'use server';
import { z } from 'zod';
import { otherPlace, PLACES } from '@/features/stock/types';
import { result } from '@/lib/result';
import { checkUser } from '@/lib/session';
import * as stock from '@/services/stock.service';

const Id = z.uuid();
const PlaceName = z.enum(PLACES);
const Lines = z.array(z.object({ variantId: Id, quantity: z.number().int().min(1).max(1_000_000) })).min(1).max(500);
const Counts = z.array(z.object({ variantId: Id, counted: z.number().int().min(0).max(1_000_000) })).min(1).max(500);

const editor = <T>(run: () => Promise<T>) => result(async () => { await checkUser('editStock'); return run(); });

export async function findProductsAction(text: string) { return editor(() => stock.findProducts(z.string().trim().min(1).max(64).parse(text))); }
export async function receiveGoodsAction(key: string, supplier: string, place: z.input<typeof PlaceName>, lines: z.input<typeof Lines>) {
  return editor(() => stock.receiveGoods(Id.parse(key), z.string().trim().min(1).max(160).parse(supplier), PlaceName.parse(place), Lines.parse(lines)));
}
export async function moveStockAction(key: string, from: z.input<typeof PlaceName>, lines: z.input<typeof Lines>) {
  return editor(() => {
    const start = PlaceName.parse(from);
    return stock.moveStock(Id.parse(key), start, otherPlace(start), Lines.parse(lines));
  });
}
export async function saveCountAction(place: z.input<typeof PlaceName>, lines: z.input<typeof Counts>, note?: string) {
  return editor(() => stock.saveCount(PlaceName.parse(place), Counts.parse(lines), z.string().max(400).optional().parse(note)));
}
