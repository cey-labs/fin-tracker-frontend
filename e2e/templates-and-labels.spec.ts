import { expect, expectTextLimits, field, optionValues, submit, test } from './fixtures';

test('creates a template with every payment type, including blank', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/templates');
  let values = [''];
  for (let i = 0; i < values.length; i++) {
    await page.getByRole('button', { name: /new template/i }).first().click();
    values = await optionValues(field(page, 'paymentType'));
    await field(page, 'name').fill(`Template ${i}`);
    await field(page, 'paymentType').selectOption(values[i]);
    await submit(page);
    await expect(page.getByText(`Template ${i}`, { exact: true })).toBeVisible();
  }
  expect(values.length).toBeGreaterThan(1);
});

test('edits a template that has blank fields', async ({ page, user }) => {
  await user.create('/api/templates', { name: 'Before', recordType: 'EXPENSE' });
  await page.goto('/templates');
  await page.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'name').fill('After');
  await submit(page);

  await expect(page.getByText('After', { exact: true })).toBeVisible();
});

test('shows an error when the note or payer of a template is too long', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/templates');
  await page.getByRole('button', { name: /new template/i }).first().click();
  await field(page, 'name').fill('Rent');
  await expectTextLimits(page, 500);
  await submit(page);
});

test('edits a label', async ({ page, user }) => {
  await user.create('/api/labels', { name: 'Before', color: '#1a7f5a' });
  await page.goto('/labels');
  await page.getByRole('button', { name: /edit/i }).first().click();
  await field(page, 'name').fill('After');
  await submit(page);

  await expect(page.getByText('After', { exact: true }).first()).toBeVisible();
});

test('creates a category', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/categories');
  await page.getByRole('button', { name: /new category/i }).first().click();
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText('Name is required')).toBeVisible();
  await field(page, 'name').fill('My category');
  await submit(page);

  await expect(page.getByText('My category', { exact: true })).toBeVisible();
});
