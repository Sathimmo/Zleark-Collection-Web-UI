import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { payAsBank } from './gateway';
import { login } from './users';

/** A new customer per test, so carts and orders never mix. */
async function signUp(page: Page) {
  const name = `test${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await page.goto('/signup');
  await page.getByLabel('First name').fill('Dara');
  await page.getByLabel('Last name').fill('Test');
  await page.getByLabel('Username').fill(name);
  await page.getByLabel('Email').fill(`${name}@example.com`);
  await page.getByLabel('Password').fill(crypto.randomUUID());
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 20_000 });
}
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });

test('buy with KHQR and save the receipt', async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page);
  await page.goto('/products/leather-biker-jacket');
  await expect(page.getByRole('button', { name: 'XXL, sold out' })).toBeDisabled();
  await page.getByRole('button', { name: 'Buy now', exact: true }).click();
  await expect(page).toHaveURL(/\/checkout$/, { timeout: 15_000 });
  await expect(page.getByLabel('Name')).toHaveValue('Dara Test');
  const pay = page.getByRole('button', { name: 'Pay $221 with KHQR' });
  await pay.click();
  await expect(page.getByText('Type your phone number.')).toBeVisible();
  await page.getByLabel('Coupon code').fill('NO-SUCH-CODE');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('This coupon code does not work for this order.')).toBeVisible();
  await page.getByLabel('Coupon code').fill('');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.getByText('Pick up', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pay $219 with KHQR' })).toBeEnabled();
  await page.getByText('Delivery', { exact: true }).first().click();
  await page.getByLabel('Phone').fill('012 345 678');
  await page.getByRole('textbox', { name: 'Address' }).fill('No. 12, Street 271, Boeng Salang, Toul Kork');
  await pay.click();
  await expect(page).toHaveURL(/\/checkout\/pay\//, { timeout: 20_000 });
  await expect(page.getByRole('img', { name: 'KHQR code to pay' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('timer')).toHaveText(/^1[0-5]:\d\d$/);
  const qr = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save the QR code' }).click();
  expect((await qr).suggestedFilename()).toMatch(/\.png$/);
  await payAsBank(page.url().split('/').pop()!);
  await expect(heading(page, 'Payment received')).toBeVisible({ timeout: 25_000 });
  await expect(page.getByText('Paid $221 with KHQR')).toBeVisible();
  await page.getByRole('link', { name: 'Download receipt' }).click();
  await expect(heading(page, 'Your receipt')).toBeVisible({ timeout: 15_000 });
  for (const [button, start] of [['Save as PDF', '%PDF'], ['Save as image', 'PNG']] as const) {
    const file = page.waitForEvent('download');
    await page.getByRole('button', { name: button }).click();
    expect((await readFile(await (await file).path())).subarray(0, 8).toString('latin1')).toContain(start);
  }
  await page.goto('/account');
  await expect(page.getByRole('link', { name: /^Receipt of/ })).toHaveCount(1);
});

test('the cart changes, saves and pays another way', async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page);
  await page.goto('/products?q=loafers');
  await page.getByRole('button', { name: 'Add Penny Loafers to the cart' }).click();
  const cart = page.getByRole('link', { name: /^Cart, 1 item$/ });
  await expect(cart).toBeVisible({ timeout: 15_000 });
  await cart.click();
  await page.getByRole('button', { name: /^One more/ }).click();
  await expect(page.getByText('$198').first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Save Penny Loafers for later' }).click();
  await expect(page.getByRole('button', { name: 'Take Penny Loafers off your saved pieces' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to checkout' }).click();
  await page.getByText('Pick up', { exact: true }).click();
  await page.getByLabel('Phone').fill('012 345 678');
  await page.getByRole('button', { name: 'Pay $198 with KHQR' }).click();
  await expect(page).toHaveURL(/\/checkout\/pay\//, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Pay another way' }).click();
  await expect(page).toHaveURL(/\/checkout$/, { timeout: 20_000 });
  await expect(page.getByText('2 x Penny Loafers')).toBeVisible();
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Remove Penny Loafers' }).click();
  await expect(page.getByText('Your cart is empty')).toBeVisible({ timeout: 15_000 });
  await page.goto('/account?tab=saved');
  await expect(page.getByText('Penny Loafers')).toBeVisible();
  await page.goto('/account?tab=details');
  await page.getByLabel('Phone (optional)').fill('098 765 432');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Your details are saved.')).toBeVisible();
});

test('a guest can look, search and filter, and logs in to buy', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Shop now' }).click();
  await page.getByRole('searchbox').fill('jacket');
  await expect(page).toHaveURL(/q=jacket/);
  await expect(heading(page, 'Bomber Jacket')).toBeVisible();
  await expect(heading(page, 'Penny Loafers')).toHaveCount(0);
  await page.goto('/products?category=jackets');
  await page.getByRole('button', { name: 'Colour' }).click();
  await page.getByRole('menuitemradio', { name: 'Olive' }).click();
  await expect(page).toHaveURL(/colour=olive/);
  await expect(page.locator('article')).toHaveCount(1);
  await page.getByRole('button', { name: 'Add Bomber Jacket to the cart' }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
});

test('forgot password needs an email first', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  await expect(page.getByText('Type your email here first')).toBeVisible();
});

test('after the login people come to their own pages', async ({ page }) => {
  await login(page, 'manager1', /\/admin/);
  await page.waitForLoadState('networkidle'); // a late answer would write the cookie again
  await page.context().clearCookies();
  await page.goto('/staff/stock/count');
  await expect(page).toHaveURL(/\/login\?next=/);
});
