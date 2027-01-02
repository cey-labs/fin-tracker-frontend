import { account, expect, test } from './fixtures';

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
  await page.locator('input[type="date"]').first().fill('2026-02-01');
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
  await page.locator('input[type="month"]').fill('2026-01');

  await expect(page.getByText('−30.50')).toBeVisible();
  await expect(page.getByText('+69.50')).toBeVisible();
  await expect(page.getByText('2 records')).toBeVisible();
  await expect(page.getByTitle('Test food: 30.50')).toContainText('100%');
  await expect(page.getByTitle('Jan 10: 10.50')).toBeAttached();
  await expect(page.getByTitle('Jan 31: 20.00')).toBeAttached();
});
