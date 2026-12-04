import { test, expect } from '@playwright/test';
import { ShopPage } from './pages/shop.page';

test('valid login displays catalog', async ({ page }) => {
  const shop = new ShopPage(page); await shop.open(); await shop.signIn();
  await expect(shop.status).toHaveText('Signed in');
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
});
test('invalid password is rejected', async ({ page }) => {
  const shop = new ShopPage(page); await shop.open(); await shop.signIn('demo@example.test', 'incorrect');
  await expect(shop.status).toHaveText('Invalid credentials');
  await expect(page.getByRole('heading', { name: 'Products' })).toBeHidden();
});
test('cart total reflects product prices', async ({ page }) => {
  const shop = new ShopPage(page); await shop.open(); await shop.signIn();
  await shop.add('Demo notebook'); await shop.add('Demo pen');
  await expect(shop.total).toHaveText('$15');
  await shop.checkout(); await expect(shop.status).toHaveText('Order placed (demo only)');
});
test('empty checkout shows validation error', async ({ page }) => {
  const shop = new ShopPage(page); await shop.open(); await shop.signIn(); await shop.checkout();
  await expect(shop.status).toHaveText('Cart is empty');
});
test('catalog API returns typed product data', async ({ request }) => {
  const res = await request.get('/api/products'); expect(res.status()).toBe(200);
  const items = await res.json(); expect(items).toHaveLength(2);
  expect(items[0]).toEqual({ id: 1, name: 'Demo notebook', price: 12 });
});
test('unauthorized admin API is denied', async ({ request }) => {
  const res = await request.get('/api/admin'); expect(res.status()).toBe(403);
  expect(await res.json()).toEqual({ error: 'Forbidden' });
});
test('invalid JSON is handled without crashing', async ({ request }) => {
  const res = await request.post('/api/login', { headers: { 'content-type': 'application/json' }, data: Buffer.from('{') });
  expect(res.status()).toBe(400); expect(await res.json()).toEqual({ error: 'Invalid JSON' });
});
