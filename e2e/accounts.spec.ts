import { account, expect, field, optionValues, submit, test } from './fixtures';

test('creates an account with a blank starting balance', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/accounts');
  await page.getByRole('button', { name: 'New account' }).click();
  await field(page, 'name').fill('Cash');
  await submit(page);

  await expect(page.getByRole('heading', { name: 'Cash' })).toBeVisible();
});

for (const { type, limit, balanceType } of [
  { type: 'CREDIT_ACCOUNT', limit: 'creditCardLimit', balanceType: 'creditBalanceType' },
  { type: 'OVERDRAFT_ACCOUNT', limit: 'overdraftLimit', balanceType: 'overdraftBalanceType' },
]) {
  test(`creates a ${type} with every balance type, including blank`, async ({ page, user }) => {
    await expect(page.getByText(user.email)).toBeVisible();
    await page.goto('/accounts');
    let values = [''];
    for (let i = 0; i < values.length; i++) {
      await page.getByRole('button', { name: 'New account' }).click();
      await field(page, 'name').fill(`Account ${i}`);
      await field(page, 'accountType').selectOption(type);
      values = await optionValues(field(page, balanceType));
      await field(page, limit).fill('500');
      await field(page, balanceType).selectOption(values[i]);
      await submit(page);
      await expect(page.getByRole('heading', { name: `Account ${i}` })).toBeVisible();
    }
    expect(values.length).toBeGreaterThan(1);
  });
}

test('edits an account', async ({ page, user }) => {
  await user.create('/api/accounts', account('Before'));
  await page.goto('/accounts');
  await page.getByRole('button', { name: 'Edit' }).click();
  await field(page, 'name').fill('After');
  await submit(page);

  await expect(page.getByRole('heading', { name: 'After' })).toBeVisible();
});
