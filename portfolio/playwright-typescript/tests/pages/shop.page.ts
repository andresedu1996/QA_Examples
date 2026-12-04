import { type Page, type Locator } from '@playwright/test';

export class ShopPage {
  readonly status: Locator;
  readonly total: Locator;
  constructor(readonly page: Page) {
    this.status = page.locator('#status');
    this.total = page.locator('#total');
  }
  async open() { await this.page.goto('/'); }
  async signIn(email = 'demo@example.test', password = 'demo-only') {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
  }
  async add(name: string) { await this.page.getByRole('button', { name: 'Add ' + name }).click(); }
  async checkout() { await this.page.getByRole('button', { name: 'Checkout' }).click(); }
}
