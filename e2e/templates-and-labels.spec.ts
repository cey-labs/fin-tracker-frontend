import { expect, field, optionValues, submit, test } from './fixtures';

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

test('edits a label', async ({ page, user }) => {
  await user.create('/api/labels', { name: 'Before', color: '#1a7f5a' });
  await page.goto('/labels');
  await page.getByRole('button', { name: /edit/i }).first().click();
  await field(page, 'name').fill('After');
  await submit(page);

  await expect(page.getByText('After', { exact: true }).first()).toBeVisible();
});
