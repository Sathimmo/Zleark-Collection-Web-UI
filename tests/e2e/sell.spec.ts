import { expect, test } from '@playwright/test';
import { as, payAsBank } from './gateway';
import { login } from './users';

const SELL = /\/staff\/sell$/;

test('a wrong password gives a clear message', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username or email').fill('nobody');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('The username or password is not right.')).toBeVisible();
});

test('without a login the staff pages go to log in', async ({ page }) => {
  await page.goto('/staff/sell');
  await expect(page).toHaveURL(/\/login/);
});

test('a clerk sees Stock but cannot sell', async ({ page }) => {
  await login(page, 'clerk1', /\/staff\/stock$/);
  await expect(page.getByRole('link', { name: 'Sell' })).toHaveCount(0);
  await page.goto('/staff/sell');
  await expect(page).not.toHaveURL(SELL);
});

test('sell with a discount, dollars and riel together', async ({ page, context }) => {
  await login(page, 'cashier1', SELL);
  await page.getByRole('button', { name: /^Add Penny Loafers/ }).click();
  await page.keyboard.type('ZL-TR-002');
  await page.keyboard.press('Enter');
  const ticket = page.getByRole('region', { name: 'Ticket' });
  await expect(ticket.getByText('Size 41, $99 each')).toBeVisible();
  await expect(ticket.getByText('Size 32, $45 each')).toBeVisible();
  await page.getByRole('button', { name: 'Add discount to Penny Loafers, size 41' }).click();
  await page.getByLabel('Discount for Penny Loafers').fill('10');
  await page.getByRole('radio', { name: 'Cash' }).or(page.getByRole('button', { name: 'Cash', exact: true })).first().click();
  await page.getByRole('button', { name: 'Take cash for $134.10' }).click();
  await expect(page).toHaveURL(/\/staff\/sell\/cash\//, { timeout: 15_000 });
  await expect(ticket.getByText('Size 32, 1 x $45')).toBeVisible();
  const finish = page.getByRole('button', { name: 'Finish sale' });
  await expect(finish).toBeDisabled();
  await page.getByRole('button', { name: '$100' }).click();
  await expect(page.getByText('Not enough yet.')).toBeVisible();
  await expect(finish).toBeDisabled();
  await page.getByRole('button', { name: '$20', exact: true }).click();
  await page.getByRole('button', { name: '100,000' }).click();
  await expect(page.getByText('$10.29')).toBeVisible();
  await finish.click();
  await expect(page.getByText('Payment received')).toBeVisible({ timeout: 15_000 });
  const receipt = await context.request.get((await page.getByRole('link', { name: 'Print receipt' }).getAttribute('href'))!);
  expect(receipt.status()).toBe(200);
  expect((await receipt.body()).subarray(0, 4).toString()).toBe('%PDF');
  await page.getByRole('link', { name: 'New sale' }).click();
  await expect(page.getByText('No products yet')).toBeVisible();
});

test('two sizes of one product show their size on the card', async ({ page }) => {
  await login(page, 'cashier1', SELL);
  const cards = page.getByRole('button', { name: /^Add Leather Biker Jacket/ });
  await expect(cards.getByText('L', { exact: true })).toBeVisible();
  await expect(cards.getByText('XXL', { exact: true })).toBeVisible();
});

test('sell with KHQR: the page sees the payment by itself', async ({ page }) => {
  await login(page, 'cashier1', SELL);
  await page.getByRole('button', { name: /^Add Brogue Derby Shoes/ }).click();
  await page.getByRole('button', { name: 'Show KHQR for $119' }).click();
  await expect(page.getByRole('img', { name: 'KHQR code to pay' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Size 42, 1 x $119')).toBeVisible();
  await page.getByRole('button', { name: 'Check payment' }).click();
  await expect(page.getByText('No payment yet.')).toBeVisible();
  const saleId = page.url().split('/').pop()!;
  await payAsBank((await as<{ orderId: string }>('cashier1', 'GET', `/pos/sales/${saleId}`)).orderId);
  await expect(page.getByText('Payment received').first()).toBeVisible({ timeout: 15_000 });
});

test('log out ends the session', async ({ page }) => {
  await login(page, 'cashier1', SELL);
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/staff/sell');
  await expect(page).toHaveURL(/\/login/);
});

test('an old login cookie that comes back after the log out is refused', async ({ page, context }) => {
  await login(page, 'cashier1', SELL);
  await page.waitForLoadState('networkidle');
  const old = (await context.cookies()).filter((c) => c.name.includes('session-token'));
  expect(old.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.waitForLoadState('networkidle');
  // What an answer does that was still on its way: it writes the old cookie again.
  await context.addCookies(old);
  expect(await (await page.request.get('/api/auth/session')).json()).toBeNull();
  await context.addCookies(old);
  await page.goto('/staff/sell');
  await expect(page).toHaveURL(/\/login/);
  // A new login still works.
  await login(page, 'cashier1', SELL);
});

test('no token reaches the browser', async ({ page }) => {
  await login(page, 'cashier1', SELL);
  const session = await (await page.request.get('/api/auth/session')).text();
  expect(session).not.toMatch(/token|eyJ/i);
  expect(await page.evaluate(() => document.cookie + JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toMatch(/session-token|eyJ/);
});
