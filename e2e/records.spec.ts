import { account, expect, field, optionValues, submit, test } from './fixtures';
import type { Page } from '@playwright/test';

async function openNewRecord(page: Page) {
  await page.getByRole('button', { name: 'New record' }).click();
  // Wait for the account and category options to load
  await expect(field(page, 'accountId').locator('option').nth(1)).toBeAttached();
  await expect(field(page, 'categoryId').locator('option').nth(1)).toBeAttached();
}

test('an expense lowers the account balance', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await openNewRecord(page);
  await field(page, 'amount').fill('250');
  await field(page, 'accountId').selectOption({ index: 1 });
  await field(page, 'categoryId').selectOption({ index: 1 });
  await submit(page);

  await page.goto('/accounts');
  await expect(page.getByText('750.00')).toBeVisible();
});

test('saves a record with every payment type, including blank', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  let values = [''];
  for (let i = 0; i < values.length; i++) {
    await openNewRecord(page);
    values = await optionValues(field(page, 'paymentType'));
    await field(page, 'amount').fill('5');
    await field(page, 'accountId').selectOption({ index: 1 });
    await field(page, 'categoryId').selectOption({ index: 1 });
    await field(page, 'paymentType').selectOption(values[i]);
    await submit(page);
  }
  expect(values.length).toBeGreaterThan(1);
  await expect(page.getByText(`${values.length} records`)).toBeVisible();
});

test('a transfer moves money between accounts', async ({ page, user }) => {
  await user.create('/api/accounts', account('From'));
  await user.create('/api/accounts', account('To'));
  await page.goto('/records');
  await openNewRecord(page);
  await page.locator('form').getByText('Transfer', { exact: true }).click();
  await field(page, 'amount').fill('100');
  await field(page, 'accountId').selectOption({ label: 'From' });
  await field(page, 'toAccountId').selectOption({ label: 'To' });
  await submit(page);

  await page.goto('/accounts');
  await expect(page.getByText('900.00')).toBeVisible();
  await expect(page.getByText('1,100.00')).toBeVisible();
});

test('edits a record that has blank fields, and can clear its note', async ({ page, user }) => {
  const { id: accountId } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/records', {
    accountId,
    amount: 5,
    currency: 'USD',
    recordType: 'EXPENSE',
    categoryId: 1,
    recordDate: '2026-01-15',
    recordTime: '10:11:12',
    paymentStatus: 'CLEARED',
    note: 'A note to remove',
  });
  await page.goto('/records');
  const table = page.locator('table');
  await expect(table.getByText('A note to remove')).toBeVisible();
  await table.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'amount').fill('6');
  await field(page, 'note').fill('');
  await submit(page);

  await expect(table.getByText('6.00')).toBeVisible();
  await expect(table.getByText('A note to remove')).toHaveCount(0);
});

test('clears the payment type of a record', async ({ page, user }) => {
  const { id: accountId } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/records', {
    accountId,
    amount: 5,
    currency: 'USD',
    recordType: 'EXPENSE',
    categoryId: 1,
    recordDate: '2026-01-15',
    paymentType: 'CARD',
  });
  await page.goto('/records');
  const edit = page.locator('table').getByRole('button', { name: 'Edit' });
  await edit.click();
  await expect(field(page, 'paymentType')).toHaveValue('CARD');
  await field(page, 'paymentType').selectOption('');
  await submit(page);

  await page.reload();
  await edit.click();
  await expect(field(page, 'amount')).toHaveValue('5');
  await expect(field(page, 'paymentType')).toHaveValue('');
});

test('shows which required fields are missing', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await openNewRecord(page);
  await field(page, 'amount').fill('5');
  await page.getByRole('button', { name: 'Save record' }).click();

  await expect(page.getByText('Account is required')).toBeVisible();
  await expect(page.getByText('Category is required')).toBeVisible();
});
