import type { OrderStep } from './types';

type Times = { status: string; paid: boolean; delivery: boolean; packedAt?: string | null; sentAt?: string | null; completedAt?: string | null };

/** One simple word for where an order is. */
export function stepOf(o: Times): OrderStep {
  if (/CANCEL|EXPIRED|FAILED/.test(o.status)) return 'cancelled';
  if (o.completedAt) return o.delivery ? 'delivered' : 'pickedUp';
  if (o.sentAt) return 'onTheWay';
  if (o.packedAt) return 'packed';
  return o.paid ? 'paid' : 'waiting';
}

export type Address = { line: string; district: string; province: string };

/** "No. 12, Street 271, Boeng Salang, Toul Kork": the last part is the khan. A province the shop delivers to can follow it. */
export function parseAddress(text: string, provinces: string[], home: string): Address | null {
  const parts = text.split(',').map((p) => p.trim()).filter(Boolean);
  const known = [home, ...provinces].find((p) => p.toLowerCase() === parts.at(-1)?.toLowerCase());
  if (known) parts.pop();
  if (parts.length < 2) return null;
  const district = parts.pop()!;
  return { line: parts.join(', '), district, province: known ?? home };
}
