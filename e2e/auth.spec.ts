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
  await page.goto('/settings');
  await expect(input('email')).toHaveValue(user.email);
  await expect(input('dateOfBirth')).toHaveValue('1990-01-01');

  // The other fields can be left alone
  await input('name').fill('New Name');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save profile' })).toBeDisabled();
  await input('dateOfBirth').fill('1991-02-03');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('button', { name: 'Save profile' })).toBeDisabled();

  // Coming back must not show the old details from the cache
  await page.getByRole('link', { name: 'Labels' }).click();
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(input('name')).toHaveValue('New Name');
  await expect(input('dateOfBirth')).toHaveValue('1991-02-03');

  await page.reload();
  await expect(input('name')).toHaveValue('New Name');
  await expect(input('dateOfBirth')).toHaveValue('1991-02-03');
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
