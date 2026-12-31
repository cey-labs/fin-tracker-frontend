import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

export const apiUrl = process.env.VITE_API_BASE_URL ?? 'http://localhost:8080';
const REFRESH_TOKEN_KEY = 'fin_tracker_refresh_token';

export const password = 'Passw0rd!x';
export const newEmail = () => `e2e-${randomUUID()}@example.com`;

export interface TestUser {
  email: string;
  /** Creates data through the API, so each test only drives the UI it is about. */
  create: (path: string, body: object) => Promise<{ id: number }>;
}

/** `user` is a new account, already signed in and on the dashboard. */
export const test = base.extend<{ user: TestUser }>({
  user: async ({ page, request }, provide) => {
    const email = newEmail();
    const response = await request.post(`${apiUrl}/api/auth/register`, {
      data: { name: 'Test User', email, password, dateOfBirth: '1990-01-01' },
    });
    expect(response.ok(), await response.text()).toBe(true);
    const { accessToken, refreshToken } = await response.json();

    await page.goto('/login');
    await page.evaluate(([key, token]) => localStorage.setItem(key, token), [REFRESH_TOKEN_KEY, refreshToken]);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    await provide({
      email,
      create: async (path, data) => {
        const created = await request.post(`${apiUrl}${path}`, {
          data,
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        expect(created.ok(), await created.text()).toBe(true);
        return created.json();
      },
    });
  },
});

export const account = (name: string) => ({
  name,
  accountType: 'GENERAL',
  initialAmount: 1000,
  currency: 'USD',
  color: '#1a7f5a',
});

export const field = (page: Page, name: string): Locator => page.locator(`form [name="${name}"]`);

export async function optionValues(select: Locator): Promise<string[]> {
  return select.locator('option').evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value));
}

/** Checks that a note or payer over the length limit shows an error, then shortens both to exactly the limit. */
export async function expectTextLimits(page: Page, noteLimit: number) {
  await field(page, 'note').fill('n'.repeat(noteLimit + 1));
  await field(page, 'payer').fill('p'.repeat(101));
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText(`Note must be at most ${noteLimit} characters`)).toBeVisible();
  await expect(page.getByText('Payer must be at most 100 characters')).toBeVisible();

  await field(page, 'note').fill('n'.repeat(noteLimit));
  await field(page, 'payer').fill('p'.repeat(100));
}

/** Submits the open form and checks it was accepted: the modal only closes after the API succeeds. */
export async function submit(page: Page) {
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator('form')).toHaveCount(0);
}

export { expect };
