import 'server-only';
import { api } from '@/lib/api';
import type { Cart, Money } from '@/features/shop/types';
import { customerDetails } from '@/lib/variant';
import { inRiel, khrPerUsd } from './shop.service';

type Item = { variantId: string; productName: string; productSlug: string; imageId?: string; attributes?: Record<string, string>; quantity: number;
  currency?: Money; lineTotal?: number; inStock?: boolean | null; sellable: boolean };
type CartResponse = { items: Item[]; totalQuantity: number; currency?: Money; subtotal?: number };
export type SavedItem = { variantId: string; productId: string; productName: string; productSlug: string; imageId?: string; currency?: Money; unitPrice?: number; inStock?: boolean | null; sellable: boolean };

export const savedItems = () => api<SavedItem[]>('/wishlist');
export const cartCount = async () => (await api<CartResponse>('/cart')).totalQuantity;

export async function getCart(): Promise<Cart> {
  const [cart, saved, rate] = await Promise.all([api<CartResponse>('/cart'), savedItems().catch(() => []), khrPerUsd()]);
  const isSaved = new Set(saved.map((s) => s.variantId));
  const currency = cart.currency ?? 'USD';
  return {
    count: cart.totalQuantity, currency, subtotal: cart.subtotal ?? null, khr: cart.subtotal != null && currency === 'USD' ? inRiel(cart.subtotal, rate) : null,
    lines: cart.items.map((i) => ({
      variantId: i.variantId, name: i.productName, slug: i.productSlug, imageId: i.imageId ?? null, details: customerDetails(i.attributes), quantity: i.quantity,
      lineTotal: i.lineTotal ?? null, currency: i.currency ?? 'USD', problem: !i.sellable ? 'notSold' : i.inStock === false ? 'soldOut' : null, saved: isSaved.has(i.variantId),
    })),
  };
}

export const addToCart = (variantId: string, quantity: number) => api<CartResponse>('/cart/items', { method: 'POST', body: { variantId, quantity } });
export const setQuantity = (variantId: string, quantity: number) => api<CartResponse>(`/cart/items/${variantId}`, { method: 'PUT', body: { quantity } });
export const removeFromCart = (variantId: string) => api<CartResponse>(`/cart/items/${variantId}`, { method: 'DELETE' });
export const save = (variantId: string) => api<void>(`/wishlist/items/${variantId}`, { method: 'PUT' });
export const unsave = (variantId: string) => api<void>(`/wishlist/items/${variantId}`, { method: 'DELETE' });
