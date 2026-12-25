// Test data for local work: the products, prices and stock of the Figma pages. Safe to run again.
//   node scripts/seed.mjs            (backend on localhost only)
//   node scripts/seed.mjs pictures   also uploads the drawings again
//   node scripts/seed.mjs stock      also counts the stock back to the numbers of the Figma pages
// The login comes from the dev users in infra/keycloak/realm-export.json.
import { REALM_FILE } from './backend-dir.mjs';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { art } from './art.mjs';

const gateway = process.env.API_GATEWAY_URL ?? 'http://localhost:8080';
if (!['localhost', '127.0.0.1'].includes(new URL(gateway).hostname)) throw new Error('Only for a local backend');
const realm = JSON.parse(await readFile(REALM_FILE));
const dev = realm.users.find((u) => u.username === 'superadmin');

let token;
async function call(method, path, body, headers = {}) {
  const res = await fetch(`${gateway}/api/v1${path}`, {
    method, signal: AbortSignal.timeout(20_000), body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
token = (await call('POST', '/auth/login', { username: dev.username, password: dev.credentials[0].value })).accessToken;

await call('PUT', '/admin/exchange-rates/USD-KHR', { rate: 4100 });

const attributes = (await call('GET', '/admin/attributes')).map((a) => a.code);
const values = {
  colour: ['white', 'burgundy', 'black', 'olive', 'navy', 'khaki', 'grey', 'brown', 'tan'],
  size: ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '40', '41', '42', '43', '44', '48', '50', '52', '54'],
};
for (const [code, name] of [['colour', 'Colour'], ['size', 'Size']]) {
  if (!attributes.includes(code)) await call('POST', '/admin/attributes', { code, name, values: values[code] });
}
const categories = {};
for (const c of await call('GET', '/admin/categories')) categories[c.name] = c.id;
for (const [i, name] of ['Sneakers', 'Jackets', 'Trousers', 'Suits', 'Shoes'].entries()) {
  categories[name] ??= (await call('POST', '/admin/categories', { name, sortOrder: (i + 1) * 10 })).id;
}

// name, category, price, then one line per size: SKU, colour, size, pieces in the shop, pieces in the warehouse
const products = [
  ['Penny Loafers', 'Shoes', 99, ['ZL-SH-003', 'navy', '41', 11, 14]],
  ['Brogue Derby Shoes', 'Shoes', 119, ['ZL-SH-002', 'tan', '42', 7, 5]],
  ['Oxford Cap-Toe Shoes', 'Shoes', 129, ['ZL-SH-001', 'brown', '43', 10, 8]],
  ['Three-Piece Vested Suit', 'Suits', 289, ['ZL-SU-002', 'grey', '50', 5, 4]],
  ['Classic Two-Piece Business Suit', 'Suits', 189, ['ZL-SU-001', 'navy', '50', 8, 6]],
  ['Pleated Tapered Trousers', 'Trousers', 65, ['ZL-TR-003', 'black', '32', 3, 2]],
  ['Slim Stretch Chinos', 'Trousers', 45, ['ZL-TR-002', 'khaki', '32', 18, 40]],
  ['Unstructured Blazer', 'Jackets', 129, ['ZL-JA-004', 'navy', 'L', 7, 6]],
  ['Bomber Jacket', 'Jackets', 89, ['ZL-JA-003', 'olive', 'M', 9, 10]],
  ['Leather Biker Jacket', 'Jackets', 219, ['ZL-JA-002', 'black', 'L', 6, 4], ['ZL-JA-002-XXL', 'black', 'XXL', 0, 0]],
  ['Suede Retro Trainers', 'Sneakers', 85, ['ZL-SN-004', 'burgundy', '42', 4, 0]],
  ['Minimal Leather Court Sneakers', 'Sneakers', 89, ['ZL-SN-001', 'white', '42', 12, 20]],
];
// Only the jacket has a text in Figma. The others show none.
const descriptions = { 'Leather Biker Jacket': 'Soft lambskin leather with a zip front. Made to go with everything.' };

if (!(await call('GET', '/admin/delivery-zones')).some((z) => z.provinces.some((p) => p.toLowerCase() === 'phnom penh'))) {
  await call('POST', '/admin/delivery-zones', { name: 'Phnom Penh', provinces: ['Phnom Penh'], fee: 2, currency: 'USD', minDays: 0, maxDays: 1, active: true });
}
/** The drawing of a product as a PNG in media-service; returns its id. */
async function upload(sku) {
  const png = await sharp(Buffer.from(art[sku]()), { density: 300 }).resize({ width: 900, height: 900, fit: 'inside' }).png().toBuffer();
  const form = new FormData();
  form.set('file', new Blob([png], { type: 'image/png' }), `${sku}.png`);
  const res = await fetch(`${gateway}/api/v1/media`, { method: 'POST', body: form, headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`POST /media: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).id;
}

const have = new Map((await call('GET', '/admin/products?size=100')).content.map((p) => [p.name, p]));
let made = 0;
for (const [name, category, price, ...sizes] of products) {
  const old = have.get(name);
  if (old) {
    const p = await call('GET', `/admin/products/${old.id}`);
    const pictures = !old.mainImageId || process.argv[2] === 'pictures';
    if (pictures || (descriptions[name] && !p.description)) {
      await call('PUT', `/admin/products/${old.id}`, { name: p.name, slug: p.slug, description: p.description ?? descriptions[name], categoryId: p.category.id,
        brandId: p.brand?.id, imageIds: pictures ? [await upload(sizes[0][0])] : p.imageIds });
    }
    continue;
  }
  const added = await call('POST', '/admin/products/full', {
    name, description: descriptions[name], categoryId: categories[category], price, place: 'SHOP', imageIds: [await upload(sizes[0][0])],
    sizes: sizes.map(([sku, colour, size, shop]) => ({ variant: { sku, attributes: { colour, size } }, startingStock: shop })),
  }, { 'Idempotency-Key': `seed-${sizes[0][0]}` });
  const lines = sizes.filter((s) => s[4] > 0).map((s) => ({
    variantId: added.product.variants.find((v) => v.sku === s[0]).id, quantity: s[4],
  }));
  if (lines.length) {
    await call('POST', '/admin/goods-receipts/direct', { supplierName: 'Test supplier', place: 'WAREHOUSE', lines },
      { 'Idempotency-Key': `seed-warehouse-${sizes[0][0]}` });
  }
  made++;
}

// The rule behind the suggested prices, and one delivery with costs for the prices page.
if (!(await call('GET', '/admin/pricing-rules')).content.some((r) => r.scope === 'GLOBAL')) {
  await call('POST', '/admin/pricing-rules', { name: 'Cost plus 60%', scope: 'GLOBAL', method: 'MARKUP', value: 60, minMargin: 25, costBasis: 'LAST', rounding: 'KHR_100', autoApply: false });
}
const costs = { 'ZL-SH-003': 52, 'ZL-SH-001': 70, 'ZL-SU-001': 112, 'ZL-TR-002': 22, 'ZL-JA-003': 48, 'ZL-JA-002': 130, 'ZL-SN-004': 45, 'ZL-SN-001': 46 };
const receipts = (await call('GET', '/admin/goods-receipts?size=100')).content;
if (!receipts.some((r) => r.lines.some((l) => l.unitCost != null))) {
  const lines = [];
  for (const p of (await call('GET', '/admin/products?size=100')).content) {
    for (const v of (await call('GET', `/admin/products/${p.id}`)).variants) {
      if (!costs[v.sku]) continue;
      await call('POST', `/admin/prices/${v.id}/unlock`); // a price set by hand gets no suggestion
      lines.push({ variantId: v.id, quantity: 1, unitCost: costs[v.sku] });
    }
  }
  await call('POST', '/admin/goods-receipts/direct', { supplierName: 'Test supplier', place: 'WAREHOUSE', currency: 'USD', lines }, { 'Idempotency-Key': 'seed-costs' });
}
// A person is on the staff list after the first visit.
for (const u of realm.users.filter((x) => x.credentials?.length && x.username !== 'customer1')) {
  const own = await call('POST', '/auth/login', { username: u.username, password: u.credentials[0].value });
  await call('GET', '/users/me', undefined, { Authorization: `Bearer ${own.accessToken}` });
}
console.log(`${made} products added, ${products.length - made} were there already`);

if (process.argv[2] === 'stock') {
  const rows = (await call('GET', '/admin/products?size=100')).content.filter((p) => products.some((x) => x[0] === p.name));
  const ids = new Map((await Promise.all(rows.map((p) => call('GET', `/admin/products/${p.id}`)))).flatMap((p) => p.variants.map((v) => [v.sku, v.id])));
  const sizes = products.flatMap((p) => p.slice(3));
  for (const [place, at] of [['SHOP', 3], ['WAREHOUSE', 4]]) {
    await call('POST', '/admin/inventory/counts', { place, lines: sizes.map((x) => ({ variantId: ids.get(x[0]), counted: x[at] })), note: 'Test data' },
      { 'Idempotency-Key': crypto.randomUUID() });
  }
  // The shop warns at 5 pieces, so the stock page shows Low.
  const shop = (await call('GET', '/admin/inventory?size=1')).content[0].storeId;
  await Promise.all([...ids.values()].map((id) => call('PUT', `/admin/inventory/${shop}/${id}/reorder-level`, { reorderLevel: 5 })));
  console.log('stock counted');
}
