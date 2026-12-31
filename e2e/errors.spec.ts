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
