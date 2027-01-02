import type { Page } from '@playwright/test';
import { account, expect, submit, test } from './fixtures';

async function chooseMonth(page: Page, month: string, year: string) {
  await page.getByLabel('Month', { exact: true }).selectOption(month);
  await page.getByLabel('Year').fill(year);
}

const record = (accountId: number, recordDate: string, changes: object = {}) => ({
  accountId,
  amount: 5,
  currency: 'USD',
  recordType: 'EXPENSE',
  categoryId: 1,
  recordDate,
  ...changes,
});

test('splits records into pages, and leaves a page that becomes empty', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/records', record(id, '2026-01-01', { note: 'The oldest' }));
  for (let day = 2; day <= 21; day++) {
    await user.create('/api/records', record(id, `2026-01-${String(day).padStart(2, '0')}`));
  }
  await page.goto('/records');
  const table = page.locator('table');
  await expect(page.getByText('21 records')).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await expect(table.getByText('2026-01-21')).toBeVisible();
  await expect(table.getByText('The oldest')).toHaveCount(0);

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(table.getByText('The oldest')).toBeVisible();

  await table.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete' }).last().click();
  await expect(page.getByText('20 records')).toBeVisible();
  await expect(table.getByText('2026-01-21')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pages' })).toHaveCount(0);
});

test('filters by account and date together, starting from the first page', async ({ page, user }) => {
  const { id: savings } = await user.create('/api/accounts', account('Savings'));
  const { id: cash } = await user.create('/api/accounts', account('Cash'));
  for (let day = 1; day <= 21; day++) {
    await user.create('/api/records', record(savings, `2026-01-${String(day).padStart(2, '0')}`));
  }
  await user.create('/api/records', record(cash, '2026-01-10', { note: 'Cash in January' }));
  await user.create('/api/records', record(cash, '2026-02-10', { note: 'Cash in February' }));
  await page.goto('/records');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await page.locator('select').first().selectOption({ label: 'Cash' });
  await page.getByLabel('From').fill('2026-02-01');
  await expect(page.getByText('1 record', { exact: true })).toBeVisible();
  await expect(page.locator('table').getByText('Cash in February')).toBeVisible();
});

test('the dashboard adds up the selected month', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  const { id: categoryId } = await user.create('/api/categories', {
    name: 'Test food',
    categoryType: 'EXPENSE',
    color: '#1a7f5a',
  });
  await user.create('/api/records', record(id, '2026-01-10', { amount: 10.5, categoryId }));
  await user.create('/api/records', record(id, '2026-01-31', { amount: 20, categoryId }));
  await user.create('/api/records', record(id, '2026-01-15', { amount: 100, recordType: 'INCOME', categoryId: undefined }));
  await user.create('/api/records', record(id, '2026-02-01', { amount: 999, categoryId }));
  await page.goto('/');
  await chooseMonth(page, 'January', '2026');

  await expect(page.getByText('−30.50')).toBeVisible();
  await expect(page.getByText('+69.50')).toBeVisible();
  await expect(page.getByText('2 records')).toBeVisible();
  await expect(page.getByTitle('Test food: 30.50')).toContainText('100%');
  await expect(page.getByTitle('Jan 10: 10.50')).toBeAttached();
  await expect(page.getByTitle('Jan 31: 20.00')).toBeAttached();
});

test('excluding an account removes it from the dashboard totals straight away', async ({ page, user }) => {
  const { id: savings } = await user.create('/api/accounts', account('Savings'));
  const { id: cash } = await user.create('/api/accounts', { ...account('Cash'), initialAmount: 300 });
  await user.create('/api/records', record(savings, '2026-01-10', { amount: 10 }));
  await user.create('/api/records', record(cash, '2026-01-10', { amount: 20 }));
  // Only links from here on, so that cached totals would show
  await page.goto('/');
  await chooseMonth(page, 'January', '2026');
  await expect(page.getByText('1,270.00')).toBeVisible();
  await expect(page.getByTitle('Jan 10: 30.00')).toBeAttached();

  await page.getByRole('link', { name: 'Accounts' }).click();
  await page.locator('div').filter({ has: page.getByRole('heading', { name: 'Cash' }) })
    .filter({ has: page.getByRole('button', { name: 'Edit' }) }).last()
    .getByRole('button', { name: 'Edit' }).click();
  await expect(page.locator('form [name="name"]')).toHaveValue('Cash');
  await page.getByLabel('Exclude from stats').check();
  await submit(page);

  await page.getByRole('link', { name: 'Dashboard' }).click();
  await chooseMonth(page, 'January', '2026');
  await expect(page.getByTitle('Jan 10: 10.00')).toBeAttached();
  await expect(page.getByText('1 account', { exact: true })).toBeVisible();
  await expect(page.getByText('1,270.00')).toHaveCount(0);
});

test('renaming a category updates the dashboard straight away', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  const category = { name: 'Old name', categoryType: 'EXPENSE', color: '#1a7f5a' };
  const { id: categoryId } = await user.create('/api/categories', category);
  await user.create('/api/records', record(id, '2026-01-10', { categoryId }));
  await page.goto('/');
  await chooseMonth(page, 'January', '2026');
  await expect(page.getByTitle('Old name: 5.00')).toBeVisible();

  await page.getByRole('link', { name: 'Categories' }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.locator('form [name="name"]').fill('New name');
  await submit(page);

  await page.getByRole('link', { name: 'Dashboard' }).click();
  await chooseMonth(page, 'January', '2026');
  await expect(page.getByTitle('New name: 5.00')).toBeVisible();
});

test('the dashboard keeps currencies apart', async ({ page, user }) => {
  const { id: dollars } = await user.create('/api/accounts', account('Dollars'));
  const { id: rupees } = await user.create('/api/accounts', { ...account('Rupees'), initialAmount: 50000, currency: 'LKR' });
  await user.create('/api/records', record(dollars, '2026-01-10', { amount: 10 }));
  await user.create('/api/records', record(rupees, '2026-01-10', { amount: 3000, currency: 'LKR' }));
  await user.create('/api/records', record(rupees, '2026-01-11', { amount: 500, currency: 'LKR' }));
  await page.goto('/');
  await chooseMonth(page, 'January', '2026');

  const tile = (label: string) => page.getByText(label, { exact: true }).locator('..');
  await expect(tile('Total balance')).toContainText('LKR 46,500.00');
  await expect(tile('Total balance')).toContainText('USD 990.00');
  await expect(tile('Expenses')).toContainText('−LKR 3,500.00');
  await expect(tile('Expenses')).toContainText('−USD 10.00');
  await expect(tile('Expenses')).toContainText('3 records');

  // The charts start with the currency that has the most records
  await expect(page.getByTitle('Jan 10: 3000.00')).toBeAttached();
  await page.getByRole('button', { name: 'USD' }).click();
  await expect(page.getByTitle('Jan 10: 10.00')).toBeAttached();
  await expect(page.getByTitle('Jan 11: 0.00')).toBeAttached();
});

test('searches notes and payers together with the other filters', async ({ page, user }) => {
  const { id: savings } = await user.create('/api/accounts', account('Savings'));
  const { id: cash } = await user.create('/api/accounts', account('Cash'));
  await user.create('/api/records', record(savings, '2026-01-10', { note: 'Birthday cake' }));
  await user.create('/api/records', record(cash, '2026-01-11', { note: 'Flour', payer: 'Cake shop' }));
  await user.create('/api/records', record(savings, '2026-01-12', { note: 'Bus ticket' }));
  await page.goto('/records');
  const table = page.locator('table');
  await expect(page.getByText('3 records')).toBeVisible();

  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && r.url().includes('/api/records/page')) requests.push(r.url());
  });
  const search = page.getByLabel('Search notes and payers');
  await search.pressSequentially('CAKE', { delay: 20 });
  await expect(page.getByText('2 records')).toBeVisible();
  await expect(table.getByText('Birthday cake')).toBeVisible();
  await expect(table.getByText('Flour')).toBeVisible();
  expect(requests).toHaveLength(1); // not one for every letter

  await page.locator('select').first().selectOption({ label: 'Cash' });
  await expect(page.getByText('1 record', { exact: true })).toBeVisible();
  await expect(table.getByText('Flour')).toBeVisible();

  await search.fill('nothing like this');
  await expect(page.getByText('No matching records')).toBeVisible();
  await search.fill('');
  await page.locator('select').first().selectOption('');
  await expect(page.getByText('3 records')).toBeVisible();
});
