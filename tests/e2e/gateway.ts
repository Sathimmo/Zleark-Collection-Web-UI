import { devPassword } from './users';

const GATEWAY = `${process.env.API_GATEWAY_URL ?? 'http://localhost:8080'}/api/v1`;

const tokens = new Map<string, Promise<string>>(); // one login per user: the gateway limits logins

/** Calls the local gateway as a dev user, for what no page can do. */
export async function as<T>(username: string, method: string, path: string, body?: unknown): Promise<T> {
  const json = { 'Content-Type': 'application/json' };
  if (!tokens.has(username)) {
    tokens.set(username, fetch(`${GATEWAY}/auth/login`, { method: 'POST', headers: json, body: JSON.stringify({ username, password: devPassword(username) }) })
      .then(async (r) => ((await r.json()) as { accessToken: string }).accessToken));
  }
  const res = await fetch(GATEWAY + path, { method, headers: { ...json, 'Idempotency-Key': crypto.randomUUID(), Authorization: `Bearer ${await tokens.get(username)}` }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Plays the bank: the KHQR payment of an order is paid. Only the dev profile of the backend has this. */
export const payAsBank = (orderId: string) => as('admin', 'POST', `/admin/payments/orders/${orderId}/simulate-success`);
