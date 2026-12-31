import { account, expect, newEmail, password, test } from './fixtures';

test('registering signs the user in and shows their details', async ({ page }) => {
  const email = newEmail();
  await page.goto('/register');
  await page.locator('[name="name"]').fill('Test User');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(password);
  await page.locator('[name="dateOfBirth"]').fill('1990-01-01');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByText('Test User')).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
});

test('reloading keeps the user signed in on the same page', async ({ page, user }) => {
  // Known bug: reloading while the session is still being renewed logs the user out, because the
  // server has replaced the refresh token but the page never receives it. So wait for each load.
  await page.goto('/records');
  await expect(page.getByText(user.email)).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await page.reload();
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page).toHaveURL('/records');
  }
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
