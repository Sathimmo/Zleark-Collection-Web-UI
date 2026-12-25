import { expect, test, type Page } from '@playwright/test';
import { login } from './users';

const STOCK = /\/staff\/stock$/;
/** Shop, warehouse, held and can sell of one row of the Stock page. */
async function numbers(page: Page, sku: string) {
  await page.goto('/staff/stock');
  const row = page.getByRole('row').filter({ hasText: `${sku},` });
  await row.waitFor();
  const cells = await row.getByRole('cell').allInnerTexts();
  return { shop: Number(cells[0]), warehouse: Number(cells[1]), held: Number(cells[2]), canSell: Number(cells[3]) };
}

test('a cashier sees the stock but cannot change it', async ({ page }) => {
  await login(page, 'cashier1', /\/staff\/sell$/);
  await page.goto('/staff/stock');
  await expect(page.getByRole('row').filter({ hasText: 'ZL-SU-002,' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Receive goods' })).toHaveCount(0);
  await page.goto('/staff/stock/count');
  await expect(page).not.toHaveURL(/count/);
});

test('receive goods in the warehouse, then move some to the shop', async ({ page }) => {
  await login(page, 'clerk1', STOCK);
  const before = await numbers(page, 'ZL-SU-002');
  await page.getByRole('link', { name: 'Receive goods' }).click();
  await page.getByLabel('Scan or search a product').waitFor();
  await page.keyboard.type('ZL-SU-002');
  await page.keyboard.press('Enter');
  await page.getByRole('textbox', { name: 'Quantity of Three-Piece Vested Suit' }).fill('3');
  await expect(page.getByText(`Warehouse ${before.warehouse} to ${before.warehouse + 3}`)).toBeVisible();
  await page.getByRole('button', { name: 'Add to stock' }).click();
  await expect(page.getByText('Type the name of the supplier.')).toBeVisible();
  await page.getByLabel('Supplier').fill('Test supplier');
  await page.getByRole('button', { name: 'Add to stock' }).click();
  await expect(page.getByText('3 pieces were added.')).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => (await numbers(page, 'ZL-SU-002')).warehouse, { timeout: 15_000 }).toBe(before.warehouse + 3);

  await page.goto('/staff/stock/move');
  await page.getByLabel('Scan or search a product').fill('vested');
  await page.getByRole('button', { name: /Three-Piece Vested Suit/ }).click();
  await page.getByRole('textbox', { name: 'Quantity of Three-Piece Vested Suit' }).fill('2');
  await page.getByRole('region', { name: 'This move' }).getByRole('button', { name: 'Move stock' }).click();
  await expect(page.getByText('2 pieces were moved.')).toBeVisible({ timeout: 15_000 });
  expect(await numbers(page, 'ZL-SU-002')).toMatchObject({ shop: before.shop + 2, warehouse: before.warehouse + 1 });
});

test('count: a scan in a number box jumps to that product and does not change the count', async ({ page }) => {
  await login(page, 'clerk1', STOCK);
  const before = await numbers(page, 'ZL-JA-004');
  await page.goto('/staff/stock/count');
  const blazer = page.getByLabel(/Counted pieces of Unstructured Blazer/);
  await blazer.fill(String(before.shop + 1));
  await expect(page.getByText('1 of ')).toBeVisible();
  await blazer.focus();
  await page.keyboard.type('ZL-SH-001');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel(/Counted pieces of Oxford/)).toBeFocused();
  await expect(blazer).toHaveValue(String(before.shop + 1));
  await page.reload();
  await expect(blazer).toHaveValue(String(before.shop + 1));
  await page.getByRole('button', { name: 'Not sure' }).click();
  await page.getByRole('button', { name: 'Save count' }).click();
  await expect(page.getByText('The count is saved.')).toBeVisible({ timeout: 15_000 });
  expect((await numbers(page, 'ZL-JA-004')).shop).toBe(before.shop + 1);
});
