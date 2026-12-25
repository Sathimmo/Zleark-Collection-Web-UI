import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { REALM_FILE } from '../../scripts/backend-dir.mjs';

type Realm = { users: { username: string; credentials?: { value: string }[] }[] };
const realm = JSON.parse(readFileSync(REALM_FILE, 'utf8')) as Realm;

export function devPassword(username: string): string {
  const password = realm.users.find((u) => u.username === username)?.credentials?.[0]?.value;
  if (!password) throw new Error(`No dev user ${username}`);
  return password;
}

/** Logs in with a dev user of the local Keycloak. */
export async function login(page: Page, username: string, home: RegExp) {
  await page.goto('/login');
  await page.getByLabel('Username or email').fill(username);
  await page.getByLabel('Password').fill(devPassword(username));
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(home, { timeout: 20_000 });
}
