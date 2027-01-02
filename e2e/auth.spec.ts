import type { Page } from '@playwright/test';
import { account, apiUrl, expect, newEmail, password, test } from './fixtures';

async function registerUser(page: Page) {
  const email = newEmail();
  const response = await page.request.post(`${apiUrl}/api/auth/register`, {
    data: { name: 'Next User', email, password, dateOfBirth: '1990-01-01' },
  });
  expect(response.ok()).toBe(true);
  return email;
}

async function signIn(page: Page, email: string) {
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText(email)).toBeVisible();
}

/** Never answers, so that accounts left over from the previous user would stay on screen. */
const holdBackAccounts = (page: Page) => page.route('**/api/accounts', () => {});

async function expectNoAccountData(page: Page) {
  await page.getByRole('link', { name: 'Accounts' }).click();
  // The loading placeholder only shows when there is no cached data
  await expect(page.locator('main .h-40.animate-pulse').first()).toBeVisible();
  await expect(page.getByText('Private savings')).toHaveCount(0);
}

test('registering signs the user in and shows their details', async ({ page }) => {
  const email = newEmail();
  await page.goto('/register');
  await page.locator('[name="name"]').fill('Test User');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.getByLabel('Day').fill('1');
  await page.getByLabel('Month').selectOption('January');
  await page.getByLabel('Year').fill('1990');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByText('Test User')).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
});

test('registering with blank fields shows what is missing', async ({ page }) => {
  await page.goto('/register');
  await page.getByRole('button', { name: 'Create account' }).click();

  for (const message of [
    'Name is required',
    'Invalid email address',
    'Password must be at least 8 characters',
    'Date of birth is required',
  ]) {
    await expect(page.getByText(message)).toBeVisible();
  }
});

test('shows the saved profile and keeps changes to it', async ({ page, user }) => {
  const input = (name: string) => page.locator(`[name="${name}"]`);
  const expectDateOfBirth = async (day: string, month: string, year: string) => {
    await expect(page.getByLabel('Day')).toHaveValue(day);
    await expect(page.getByLabel('Month')).toHaveValue(month);
    await expect(page.getByLabel('Year')).toHaveValue(year);
  };
  await page.goto('/settings');
  await expect(input('email')).toHaveValue(user.email);
  await expectDateOfBirth('01', '01', '1990');

  // The other fields can be left alone
  await input('name').fill('New Name');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save profile' })).toBeDisabled();
  await page.getByLabel('Day').fill('3');
  await page.getByLabel('Month').selectOption('February');
  await page.getByLabel('Year').fill('1991');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('button', { name: 'Save profile' })).toBeDisabled();

  // Coming back must not show the old details from the cache
  await page.getByRole('link', { name: 'Labels' }).click();
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(input('name')).toHaveValue('New Name');
  await expectDateOfBirth('03', '02', '1991');

  await page.reload();
  await expect(input('name')).toHaveValue('New Name');
  await expectDateOfBirth('03', '02', '1991');
});

test('reloading repeatedly keeps the user signed in on the same page', async ({ page, user }) => {
  await page.goto('/records');
  for (let i = 0; i < 3; i++) {
    await page.reload();
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page).toHaveURL('/records');
  }
});

test('reloading before the renewed session arrives keeps the user signed in', async ({ page, user }) => {
  let renewed = () => {};
  const serverRenewed = new Promise<void>((resolve) => (renewed = resolve));
  // The server replaces the refresh token, but the page never gets the response
  await page.route('**/api/auth/refresh', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    await route.fetch();
    renewed();
  });
  await page.goto('/records');
  await serverRenewed;
  await page.unroute('**/api/auth/refresh');
  await page.reload();

  await expect(page.getByText(user.email)).toBeVisible();
  await expect(page).toHaveURL('/records');
});

test('an expired access token is renewed without losing the request', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  let rejected = false;
  await page.route('**/api/accounts', async (route) => {
    if (rejected || route.request().method() !== 'GET') return route.continue();
    rejected = true;
    await route.fulfill({ status: 401, headers: { 'Access-Control-Allow-Origin': 'http://localhost:5173' } });
  });

  await page.goto('/accounts');

  await expect(page.getByRole('heading', { name: 'Savings' })).toBeVisible();
  expect(rejected).toBe(true);
});

test('an invalid saved session leads to the login page', async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(() => localStorage.setItem('fin_tracker_refresh_token', 'invalid'));
  await page.goto('/');

  await expect(page).toHaveURL('/login');
});

test('logging out ends the session', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.getByTitle('Log out').click();
  await expect(page).toHaveURL('/login');

  await page.goto('/');
  await expect(page).toHaveURL('/login');
});

test('the next user to log in never sees the previous one\'s data', async ({ page, user }) => {
  await user.create('/api/accounts', account('Private savings'));
  const nextUser = await registerUser(page);
  await page.goto('/accounts');
  await expect(page.getByRole('heading', { name: 'Private savings' })).toBeVisible();

  await page.getByTitle('Log out').click();
  await holdBackAccounts(page);
  await signIn(page, nextUser);
  await expectNoAccountData(page);
});

test('a tab drops the old data when another tab signed in as someone else', async ({ page, user, context }) => {
  await user.create('/api/accounts', account('Private savings'));
  const nextUser = await registerUser(page);
  await page.goto('/accounts');
  await expect(page.getByRole('heading', { name: 'Private savings' })).toBeVisible();
  await page.getByRole('link', { name: 'Labels' }).click();

  const otherTab = await context.newPage();
  await otherTab.goto('/');
  await otherTab.getByTitle('Log out').click();
  await signIn(otherTab, nextUser);

  await holdBackAccounts(page);
  // The first tab's access token expires, so it renews the session, which now belongs to the next user
  await page.route('**/api/templates', (route) => route.fulfill({
    status: 401, headers: { 'Access-Control-Allow-Origin': 'http://localhost:5173' },
  }), { times: 2 });
  await page.getByRole('link', { name: 'Templates' }).click();
  await expect(page.getByText(nextUser)).toBeVisible();
  await expectNoAccountData(page);
});

test('login works, and is blocked after too many wrong passwords', async ({ page, user }) => {
  await page.getByTitle('Log out').click();
  const login = async (value: string) => {
    await page.locator('[name="email"]').fill(user.email);
    await page.locator('[name="password"]').fill(value);
    const response = page.waitForResponse((r) => r.url().endsWith('/api/auth/login') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Sign in' }).click();
    return (await response).status();
  };

  expect(await login(password)).toBe(200);
  await expect(page).toHaveURL('/');
  await page.getByTitle('Log out').click();

  for (let i = 0; i < 10; i++) expect(await login('wrong-password')).toBe(401);
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  expect(await login(password)).toBe(429);
  await expect(page.getByText('Too many failed attempts')).toBeVisible();
});
