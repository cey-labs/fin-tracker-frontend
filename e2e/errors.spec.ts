import { account, expect, field, password, submit, test } from './fixtures';

test('shows why the backend rejected a save, and keeps the form open', async ({ page, user }) => {
  await user.create('/api/labels', { name: 'Holiday', color: '#1a7f5a' });
  await page.goto('/labels');
  await page.getByRole('button', { name: /new label/i }).first().click();
  await field(page, 'name').fill('Holiday');
  await page.locator('form button[type="submit"]').click();

  await expect(page.getByRole('alert')).toContainText('already exists');
  await expect(field(page, 'name')).toHaveValue('Holiday');

  await field(page, 'name').fill('Holiday 2');
  await submit(page);
  await expect(page.getByText('Label created')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('shows an error when the connection drops during a save', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/accounts');
  await page.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'name').fill('Renamed');
  await page.route('**/api/accounts/*', (route) => route.abort());
  await page.locator('form button[type="submit"]').click();

  await expect(page.getByRole('alert')).toContainText("Couldn't reach the server");
  await page.unroute('**/api/accounts/*');
  await submit(page);
  await expect(page.getByRole('heading', { name: 'Renamed' })).toBeVisible();
});

test('shows an error when saving while offline', async ({ page, user, context }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/accounts');
  await page.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'name').fill('Renamed');
  await context.setOffline(true);
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText("Couldn't reach the server");

  await context.setOffline(false);
  await submit(page);
  await expect(page.getByRole('heading', { name: 'Renamed' })).toBeVisible();
});

for (const { link, api } of [
  { link: 'Dashboard', api: 'records' },
  { link: 'Accounts', api: 'accounts' },
  { link: 'Records', api: 'records' },
  { link: 'Categories', api: 'categories' },
  { link: 'Labels', api: 'labels' },
  { link: 'Templates', api: 'templates' },
  { link: 'Settings', api: 'v1/users' },
]) {
  test(`${link} shows an error, not an empty page, when its data fails to load`, async ({ page, user }) => {
    await expect(page.getByText(user.email)).toBeVisible();
    const url = new RegExp(`/api/${api}`);
    await page.route(url, (route) => route.abort());
    // Start elsewhere, so that the page has nothing cached
    await page.goto(link === 'Labels' ? '/templates' : '/labels');
    await page.getByRole('link', { name: link }).first().click();

    const error = page.getByRole('alert');
    await expect(error).toContainText("Couldn't load your data");
    await expect(page.getByText(/^No /)).toHaveCount(0);

    await page.unroute(url);
    await error.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: link, exact: true })).toBeVisible();
    await expect(error).toHaveCount(0);
  });
}

test('opening a page while offline shows an error', async ({ page, user, context }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/labels');
  await expect(page.getByRole('heading', { name: 'Labels', exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('link', { name: 'Accounts' }).click();
  await expect(page.getByRole('alert')).toContainText("Couldn't load your data");

  // Other pages that already have their data still work
  await page.getByRole('link', { name: 'Labels' }).click();
  await expect(page.getByRole('heading', { name: 'Labels', exact: true })).toBeVisible();

  await context.setOffline(false);
  await page.getByRole('link', { name: 'Accounts' }).click();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'Savings' })).toBeVisible();
});

test('the new record form shows an error when its options fail to load', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.route('**/api/categories', (route) => route.abort());
  await page.goto('/labels');
  await page.setViewportSize({ width: 390, height: 800 }); // the button is in the mobile header
  await page.getByRole('button', { name: 'Add record' }).first().click();
  await expect(page.getByRole('alert')).toContainText("Couldn't load your data");
  await expect(page.getByRole('heading', { name: 'Labels', exact: true })).toBeVisible();

  await page.unroute('**/api/categories');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(field(page, 'amount')).toBeVisible();
});

test('keeps showing loaded data when refreshing it fails', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await user.create('/api/labels', { name: 'Holiday', color: '#1a7f5a' });
  await page.goto('/labels');
  await expect(page.getByText('Holiday')).toBeVisible();
  let failed = 0;
  await page.route('**/api/labels', (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    failed++;
    return route.abort();
  });
  await page.getByRole('button', { name: /new label/i }).first().click();
  await field(page, 'name').fill('Work');
  await submit(page); // reloads the labels

  await expect.poll(() => failed).toBe(2); // the first try and its retry
  await expect(page.getByText('Holiday')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('shows an error when a delete fails', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/accounts');
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({ status: 500, headers: { 'Access-Control-Allow-Origin': 'http://localhost:5173' }, json: {} })
  );
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete' }).last().click();

  await expect(page.getByRole('alert')).toContainText('Something went wrong');
  await expect(page.getByRole('heading', { name: 'Savings' })).toBeVisible();
});

test('a failed login does not leave an error behind after signing in', async ({ page, user }) => {
  await page.getByTitle('Log out').click();
  await page.locator('[name="email"]').fill(user.email);
  await page.locator('[name="password"]').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await page.locator('[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText(user.email)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
