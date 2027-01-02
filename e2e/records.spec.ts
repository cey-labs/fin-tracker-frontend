import { account, expect, expectTextLimits, field, optionValues, submit, test } from './fixtures';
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

test('moving a record to another account updates both balances straight away', async ({ page, user }) => {
  const { id: accountId } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/accounts', account('Cash'));
  await user.create('/api/records', {
    accountId,
    amount: 100,
    currency: 'USD',
    recordType: 'EXPENSE',
    categoryId: 1,
    recordDate: '2026-01-15',
  });
  // Load the balances first, and use links from then on, so that cached ones would show
  await page.goto('/accounts');
  const card = (name: string) =>
    page.locator('div').filter({ has: page.getByRole('heading', { name }) }).filter({ hasText: /\d\.\d\d/ }).last();
  await expect(card('Savings')).toContainText('900.00');
  await expect(card('Cash')).toContainText('1,000.00');

  await page.getByRole('link', { name: 'Records' }).click();
  await page.locator('table').getByRole('button', { name: 'Edit' }).click();
  await field(page, 'accountId').selectOption({ label: 'Cash (USD)' });
  await submit(page);
  await page.getByRole('link', { name: 'Accounts' }).click();

  await expect(card('Savings')).toContainText('1,000.00');
  await expect(card('Cash')).toContainText('900.00');
});

test('changing an expense to a transfer and back moves the money', async ({ page, user }) => {
  const { id: accountId } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/accounts', account('Cash'));
  await user.create('/api/records', {
    accountId,
    amount: 100,
    currency: 'USD',
    recordType: 'EXPENSE',
    categoryId: 1,
    payer: 'Corner shop',
    recordDate: '2026-01-15',
  });
  await page.goto('/records');
  const edit = page.locator('table').getByRole('button', { name: 'Edit' });
  await edit.click();
  await page.locator('form').getByText('Transfer', { exact: true }).click();
  await field(page, 'toAccountId').selectOption({ label: 'Cash' });
  await submit(page);
  await page.goto('/accounts');
  await expect(page.getByText('1,100.00')).toBeVisible();

  await page.goto('/records');
  await edit.click();
  await page.locator('form').getByText('Expense', { exact: true }).click();
  await expect(field(page, 'payer')).toHaveValue('');
  await field(page, 'categoryId').selectOption({ index: 1 });
  await submit(page);
  await page.goto('/accounts');
  await expect(page.getByText('900.00')).toBeVisible();
  await expect(page.getByText('1,100.00')).toHaveCount(0);
});

test('shows an error when the note or payer is too long', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await openNewRecord(page);
  await field(page, 'amount').fill('5');
  await field(page, 'accountId').selectOption({ index: 1 });
  await field(page, 'categoryId').selectOption({ index: 1 });
  await expectTextLimits(page, 1000);
  await submit(page);
});

test('shows which required fields are missing', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await openNewRecord(page);
  await page.getByRole('button', { name: 'Save record' }).click();

  await expect(page.getByText('Amount is required')).toBeVisible();

  // These are only checked once the other fields are valid
  await field(page, 'amount').fill('5');
  await page.getByRole('button', { name: 'Save record' }).click();

  await expect(page.getByText('Account is required')).toBeVisible();
  await expect(page.getByText('Category is required')).toBeVisible();
});

test('a record is in the currency of its account', async ({ page, user }) => {
  await user.create('/api/accounts', { ...account('Rupees'), currency: 'LKR' });
  await page.goto('/records');
  await openNewRecord(page);
  await field(page, 'amount').fill('5');
  await field(page, 'accountId').selectOption({ label: 'Rupees (LKR)' });
  await expect(page.getByText('Amount (LKR)')).toBeVisible();
  await field(page, 'categoryId').selectOption({ index: 1 });
  await submit(page);

  await expect(page.locator('table').getByText('−LKR 5.00')).toBeVisible();
});

test('a transfer only offers accounts in the same currency', async ({ page, user }) => {
  await user.create('/api/accounts', account('Dollars'));
  await user.create('/api/accounts', account('More dollars'));
  await user.create('/api/accounts', { ...account('Rupees'), currency: 'LKR' });
  await page.goto('/records');
  await openNewRecord(page);
  await page.locator('form').getByText('Transfer', { exact: true }).click();
  const to = field(page, 'toAccountId');
  await field(page, 'accountId').selectOption({ label: 'Dollars' });
  await expect(to.locator('option')).toHaveText(['Select…', 'Dollars', 'More dollars']);
  await expect(page.getByText('Only USD accounts')).toBeVisible();
  await to.selectOption({ label: 'More dollars' });

  // The chosen account no longer fits, so it is cleared
  await field(page, 'accountId').selectOption({ label: 'Rupees' });
  await expect(to).toHaveValue('');
  await field(page, 'amount').fill('5');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByText('To account is required')).toBeVisible();
});

test('the currency of an account with records cannot change', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/records', { accountId: id, amount: 5, recordType: 'EXPENSE', recordDate: '2026-01-15' });
  await page.goto('/accounts');
  await page.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'currency').fill('LKR');
  await page.locator('form button[type="submit"]').click();

  await expect(page.getByRole('alert')).toContainText('Cannot change the currency of an account that has records');
});
