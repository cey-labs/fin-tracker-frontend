import { account, expect, field, newEmail, password, submit, test } from './fixtures';

// These press real keys where it matters: fill() sets a value directly, which hides problems with typing it.

test('a birth date can be typed after clicking anywhere in its fields', async ({ page }) => {
  await page.goto('/register');
  await expect(page.getByLabel('Month')).toHaveCSS('background-image', /svg/); // the arrow of a dropdown
  await page.getByLabel('Year').click();
  await page.keyboard.type('1998');
  await page.getByLabel('Day').click();
  await page.keyboard.type('7');
  await page.keyboard.press('Tab');
  await page.keyboard.type('May');
  await expect(page.getByLabel('Month')).toHaveValue('05');
  await expect(page.getByLabel('Year')).toHaveValue('1998');

  await field(page, 'name').fill('Test User');
  await field(page, 'email').fill(newEmail());
  await field(page, 'password').fill(password);
  const request = page.waitForRequest('**/api/auth/register');
  await page.getByRole('button', { name: 'Create account' }).click();
  expect((await request).postDataJSON().dateOfBirth).toBe('1998-05-07');
  await expect(page).toHaveURL('/');
});

test('explains what is wrong with a birth date', async ({ page }) => {
  await page.goto('/register');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Date of birth is required')).toBeVisible();

  const nextYear = String(new Date().getFullYear() + 1);
  for (const [day, month, year, message] of [
    ['31', '', '', 'Enter the day, month and year'],
    ['31', 'February', '98', 'Enter all 4 digits of the year'],
    ['31', 'February', '1998', 'This date does not exist'],
    ['28', 'February', '1098', 'Year must be 1900 or later'],
    ['28', 'February', nextYear, 'Date of birth must be in the past'],
  ]) {
    await page.getByLabel('Day').fill(day);
    await page.getByLabel('Month').selectOption(month && { label: month });
    await page.getByLabel('Year').fill(year);
    await expect(page.getByText(message)).toBeVisible();
  }
  await page.getByLabel('Year').fill('2000');
  await expect(page.getByRole('group', { name: 'Date of birth' }).locator('p')).toHaveCount(0);
});

test('registering with an email that is taken says so', async ({ page, user }) => {
  await page.getByTitle('Log out').click();
  await page.goto('/register');
  await field(page, 'name').fill('Test User');
  await field(page, 'email').fill(user.email);
  await field(page, 'password').fill(password);
  await page.getByLabel('Day').fill('1');
  await page.getByLabel('Month').selectOption('01');
  await page.getByLabel('Year').fill('1990');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Email already registered')).toBeVisible();
});

test('a password can be shown, and a label focuses its field', async ({ page }) => {
  await page.goto('/login');
  await page.getByText('Password', { exact: true }).click();
  await page.keyboard.type('secret');
  const input = field(page, 'password');
  await expect(input).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(input).toHaveAttribute('type', 'text');
  await expect(input).toHaveValue('secret');
});

test('a month can be typed on the dashboard, cleared and stepped through', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  const months: (string | null)[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && r.url().includes('/records/summary')) months.push(new URL(r.url()).searchParams.get('startDate'));
  });
  const year = page.getByLabel('Year');
  await page.getByLabel('Month', { exact: true }).selectOption('May');
  await year.click();
  await page.keyboard.type('2024', { delay: 50 });
  await expect(year).toBeFocused();
  await expect(page.getByText('May 2024')).toBeVisible();
  await expect.poll(() => months.at(-1)).toBe('2024-05-01');
  expect(months).toHaveLength(2); // one for the month and one for the year, not one for every digit

  await year.fill('');
  await expect(page.getByText('May 2024')).toBeVisible();
  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(year).toHaveValue('2024');
  await expect(page.getByText('April 2024')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('typing a date filter only loads records for the finished year', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/records');
  await expect(page.getByText('No records found')).toBeVisible();
  const dates: (string | null)[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && r.url().includes('/records/page')) dates.push(new URL(r.url()).searchParams.get('startDate'));
  });
  await page.getByLabel('From').focus();
  await page.keyboard.type('05072024', { delay: 50 });
  await expect(page.getByLabel('From')).toHaveValue('2024-05-07');
  await expect(page.getByText('No matching records')).toBeVisible();
  expect(dates).toEqual(['2024-05-07']);

  await page.getByLabel('To', { exact: true }).fill('2024-05-01');
  await expect(page.getByText('The From date is after the To date')).toBeVisible();
});

test('a year has at most 4 digits', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/records');
  await page.getByRole('button', { name: 'New record' }).click();
  await field(page, 'recordDate').focus();
  await page.keyboard.type('0507202456');
  await expect(field(page, 'recordDate')).toHaveValue(/^\d{4}-/);
});

test('scrolling over an amount does not change it', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await page.getByRole('button', { name: 'New record' }).click();
  await expect(field(page, 'amount')).toBeFocused();
  await page.keyboard.type('5');
  await field(page, 'amount').hover();
  await page.mouse.wheel(0, 300);
  await expect(field(page, 'amount')).not.toBeFocused();
  await expect(field(page, 'amount')).toHaveValue('5');
});

test('changing the type of a record clears its category', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await page.goto('/records');
  await page.getByRole('button', { name: 'New record' }).click();
  await field(page, 'amount').fill('5');
  await field(page, 'accountId').selectOption({ index: 1 });
  await field(page, 'categoryId').selectOption({ index: 1 });
  await page.locator('form').getByText('Income', { exact: true }).click();
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByText('Category is required')).toBeVisible();
});

test('editing a template shows its account and category', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/templates', { name: 'Rent', recordType: 'EXPENSE', accountId: id, categoryId: 1 });
  await page.goto('/templates');
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(field(page, 'accountId')).toHaveValue(String(id));
  await expect(field(page, 'categoryId')).toHaveValue('1');
});

test('using a template asks for what it lacks, and saves the amount and date entered', async ({ page, user }) => {
  await user.create('/api/accounts', account('Savings'));
  await user.create('/api/templates', { name: 'Rent', recordType: 'EXPENSE', categoryId: 1 });
  await page.goto('/templates');
  await page.getByRole('button', { name: 'Use template' }).click();
  const dialog = page.getByRole('dialog', { name: 'Use template' });
  await dialog.getByLabel('Account').selectOption({ index: 1 });
  await dialog.getByLabel('Date').fill('2026-01-15');
  await dialog.getByRole('button', { name: 'Create record' }).click();
  await expect(dialog.getByLabel('Amount')).toBeFocused(); // it is required
  await page.keyboard.type('12.50');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Record created from template')).toBeVisible();

  await page.goto('/records');
  const table = page.locator('table');
  await expect(page.getByText('1 record', { exact: true })).toBeVisible();
  await expect(table.getByText('12.50')).toBeVisible();
  await expect(table.getByText('2026-01-15')).toBeVisible();
});

test('the amount entered replaces the amount of the template', async ({ page, user }) => {
  const { id } = await user.create('/api/accounts', account('Savings'));
  await user.create('/api/templates', { name: 'Rent', recordType: 'EXPENSE', accountId: id, amount: 100 });
  await page.goto('/templates');
  await page.getByRole('button', { name: 'Use template' }).click();
  await page.getByLabel('Amount').fill('80');
  await page.getByRole('button', { name: 'Create record' }).click();
  await expect(page.getByText('Record created from template')).toBeVisible();
  await page.getByRole('link', { name: 'Records' }).click();
  await expect(page.locator('table').getByText('80.00')).toBeVisible();
});

test.describe('in Sri Lanka just after midnight', () => {
  test.use({ timezoneId: 'Asia/Colombo' });

  test('a new record is dated today, not yesterday', async ({ page, user }) => {
    await expect(page.getByText(user.email)).toBeVisible();
    await page.clock.setFixedTime(new Date('2027-01-02T22:00:00Z')); // 03:30 on 3 January
    await page.goto('/records');
    await page.getByRole('button', { name: 'New record' }).click();
    await expect(field(page, 'recordDate')).toHaveValue('2027-01-03');
  });
});

test('Escape and clicks outside close a form, unless something was typed', async ({ page, user }) => {
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto('/labels');
  const open = page.getByRole('button', { name: 'New label' }).first();
  const dialog = page.getByRole('dialog', { name: 'New label' });
  await open.click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await open.click();
  await page.mouse.click(5, 5);
  await expect(dialog).toHaveCount(0);

  await open.click();
  await expect(field(page, 'name')).toBeFocused();
  await page.keyboard.type('Holiday');
  await page.mouse.click(5, 5);
  await page.keyboard.press('Escape');
  await expect(field(page, 'name')).toHaveValue('Holiday');
  await submit(page);
  await expect(page.getByText('Holiday')).toBeVisible();
});
