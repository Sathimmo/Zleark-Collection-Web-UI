import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { as, payAsBank } from './gateway';
import { login } from './users';

const HOME = /\/admin$/;
type Found = { content: { id: string; name: string }[] };

test('Today shows the day and the report downloads', async ({ page }) => {
  await login(page, 'manager1', HOME);
  await expect(page.getByRole('heading', { name: 'Last 7 days' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Staff', exact: true })).toHaveCount(0); // only admins manage staff
  await page.goto('/admin/staff');
  await expect(page).not.toHaveURL(/\/staff/);
  await page.goto('/admin/products/new');
  await expect(page).not.toHaveURL(/\/new/);
  await page.goto('/admin');
  const file = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download report' }).click();
  expect((await file).suggestedFilename()).toMatch(/\.pdf$/);
});

test('a paid order is packed, sent, delivered, and its refund is refused and approved', async ({ page }) => {
  test.setTimeout(90_000);
  const loafers = (await as<Found>('admin', 'GET', '/admin/products?q=Penny')).content[0]!.id;
  const [size] = await as<{ id: string }[]>('admin', 'GET', `/admin/products/${loafers}/variants`);
  await as('customer1', 'POST', '/cart/items', { variantId: size!.id, quantity: 1 });
  const order = await as<{ id: string; orderNumber: string }>('customer1', 'POST', '/checkout', {
    paymentMethod: 'KHQR', delivery: { recipientName: 'Sokha Test', phone: '012 000 111', line: 'No. 1', district: 'Toul Kork', province: 'Phnom Penh' } });
  await expect(() => as('customer1', 'POST', `/payments/orders/${order.id}/initiate`)).toPass({ timeout: 15_000 }); // the payment follows the order
  await payAsBank(order.id);
  await login(page, 'admin', HOME);
  const number = page.getByRole('heading', { name: order.orderNumber });
  await expect(async () => { // the order hears of the payment a moment later
    await page.goto(`/admin/orders?order=${order.id}`);
    await expect(number).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 20_000 });
  const panel = page.getByRole('region', { name: order.orderNumber });
  await expect(panel.getByText('Sokha Test')).toBeVisible();
  await page.getByRole('button', { name: 'Start packing' }).click();
  await expect(panel.getByText('Packing')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Send it' }).click();
  await expect(number).toHaveCount(0, { timeout: 15_000 });
  await page.goto(`/admin/orders?tab=way&order=${order.id}`);
  await page.getByRole('button', { name: 'Delivered' }).click();
  await expect(number).toHaveCount(0, { timeout: 15_000 });
  await page.goto(`/admin/orders?tab=done&order=${order.id}`);
  await expect(panel.getByText('Done')).toBeVisible();

  const refund = `/admin/orders?tab=refunds&order=${order.id}`;
  await as('customer1', 'POST', `/orders/${order.id}/refund-requests`, { reason: 'Wrong size' });
  await page.goto(refund);
  await expect(panel.getByText('Wrong size')).toBeVisible();
  await page.getByRole('button', { name: 'Refuse' }).click();
  await page.getByLabel(/^Why not/).fill('It was worn');
  await page.getByRole('button', { name: 'Refuse' }).click();
  await expect(number).toHaveCount(0, { timeout: 15_000 });
  await as('customer1', 'POST', `/orders/${order.id}/refund-requests`, { reason: 'Not worn, please look again' });
  await page.goto('/admin');
  await expect(page.getByText(/refunds? to approve$/)).toBeVisible();
  await page.goto(refund);
  await page.getByRole('button', { name: /^Refund \$/ }).click();
  await expect(panel.getByText('Approved', { exact: true }).or(page.getByText('No refunds to decide')).first()).toBeVisible({ timeout: 15_000 });
});

test('a price below the lowest is refused for a manager, a good one is saved', async ({ page }) => {
  await login(page, 'manager1', HOME);
  await page.goto('/admin/products');
  await page.getByRole('link', { name: 'Edit the price of Classic Two-Piece Business Suit' }).click();
  await expect(page.getByRole('heading', { name: 'Classic Two-Piece Business Suit' })).toBeVisible();
  const price = page.getByLabel('Price in dollars');
  const save = page.getByRole('button', { name: 'Save price' });
  await price.fill('100');
  await save.click();
  await expect(page.getByRole('alert').filter({ hasText: 'lowest allowed' })).toBeVisible({ timeout: 15_000 });
  for (const [typed, riel] of [['190', 'KHR 779,000'], ['189', 'KHR 774,900']] as const) { // and back to the seed price
    await price.fill(typed);
    await expect(page.getByText(riel)).toBeVisible();
    await save.click();
    await expect(page.getByText('The price is saved.')).toBeVisible({ timeout: 15_000 });
  }
});

test('add a product, then scan its label at the till', async ({ page }) => {
  test.setTimeout(90_000);
  const name = `Test Jacket ${Date.now().toString(36)}`;
  await login(page, 'admin', HOME);
  await page.goto('/admin/products/new');
  await page.getByRole('button', { name: 'Save product' }).click();
  await expect(page.getByText('Type the name of the product.')).toBeVisible();
  await page.getByLabel('Upload photo').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: await sharp({ create: { width: 300, height: 300, channels: 3, background: '#a5673f' } }).png().toBuffer() });
  await page.getByLabel('Product name').fill(name);
  await page.getByRole('radio', { name: 'Jackets' }).or(page.getByRole('button', { name: 'Jackets', exact: true })).first().click();
  await page.getByLabel('Cost').fill('55');
  await page.getByLabel('Selling price').fill('95');
  await page.getByRole('group', { name: 'Quantity of M', exact: true }).getByRole('button').last().click({ clickCount: 2 });
  await expect(page.getByText('2 labels')).toBeVisible();
  await expect(page.getByText('KHR 389,500')).toBeVisible();
  const sku = (await page.getByText(/^ZL-JA-\d+-M$/).textContent())!;
  await page.getByRole('button', { name: 'Save product' }).click();
  await expect(page.getByText('The product is saved. You can print the labels now.')).toBeVisible({ timeout: 25_000 });
  try {
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.print-only > div')).toHaveCount(2);
    await expect(page.getByRole('heading', { name: 'Add product' })).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await page.goto('/admin/products');
    await expect(page.getByRole('heading', { name })).toBeVisible(); // the newest product is open
    await expect(page.getByText('$40 (42%)')).toBeVisible(); // the cost was kept
    await page.goto('/admin/sell');
    await expect(page.getByText('No products yet')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Scan a barcode or QR code, or search' })).toBeFocused(); // ready for the scanner
    await page.keyboard.type(sku);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: `Add discount to ${name}` })).toBeVisible({ timeout: 15_000 });
  } finally { // the test product leaves the shop again
    const made = (await as<Found>('admin', 'GET', `/admin/products?q=${encodeURIComponent(name)}`)).content[0]!;
    await as('admin', 'PATCH', `/admin/products/${made.id}/status`, { status: 'ARCHIVED' });
  }
});

test('add somebody, change the role, turn the account off', async ({ page }) => {
  const id = Date.now().toString(36);
  await login(page, 'admin', HOME);
  await page.goto('/admin/staff');
  await expect(page.getByRole('link', { name: 'Edit Super Admin' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Add staff' }).click();
  const add = page.getByRole('button', { name: 'Add staff' });
  await add.click();
  await expect(page.getByText('Type the first and last name.')).toBeVisible();
  await expect(page.getByText('Check the email.')).toBeVisible();
  await expect(page.getByRole('radio', { name: /^Admin/ })).toHaveCount(0);
  await page.getByLabel('Full name').fill(`Test ${id}`);
  await page.getByLabel('Phone number').fill('012 345 678');
  await page.getByLabel('Email').fill(`staff-${id}@example.com`);
  await add.click();
  await expect(page.getByText(new RegExp(`^Test ${id} is added`))).toBeVisible({ timeout: 20_000 });
  await page.goto('/admin/staff');
  await page.getByRole('link', { name: `Edit Test ${id}` }).click();
  await page.waitForLoadState('networkidle'); // the form takes its values once React runs
  await page.getByText('Inventory clerk', { exact: true }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('The changes are saved.')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Turn account off' }).click();
  await expect(page.getByRole('button', { name: 'Turn account on' })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('link', { name: 'Back to staff' }).click();
  const row = page.getByRole('row').filter({ hasText: `Test ${id}` });
  await expect(row).toContainText('Inventory clerk');
  await expect(row).toContainText('Cannot log in');
});

test('an admin sells for cash and stays in the admin area', async ({ page }) => {
  await login(page, 'admin', HOME);
  await page.getByRole('link', { name: 'Sell', exact: true }).click();
  await page.getByRole('button', { name: /^Add Oxford Cap-Toe Shoes/ }).click();
  await page.getByRole('radio', { name: 'Cash' }).or(page.getByRole('button', { name: 'Cash', exact: true })).first().click();
  await page.getByRole('button', { name: 'Take cash for $129' }).click();
  await expect(page).toHaveURL(/\/admin\/sell\/cash\//, { timeout: 15_000 });
  await page.getByRole('button', { name: '$100' }).click();
  await page.getByRole('button', { name: '$50', exact: true }).click();
  await expect(page.getByText('$21', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish sale' }).click();
  await expect(page.getByText('Payment received')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('link', { name: 'New sale' }).click();
  await expect(page).toHaveURL(/\/admin\/sell$/);
});
