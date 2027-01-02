import { z } from 'zod';
import { today } from '../lib/date';

/** The value of a DateOfBirthInput, which may be unfinished. Becomes "YYYY-MM-DD". */
export const dateOfBirth = z.string().transform((value, ctx) => {
  const fail = (message: string) => {
    ctx.addIssue({ code: 'custom', message });
    return z.NEVER;
  };
  if (!value) return fail('Date of birth is required');

  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return fail('Enter the day, month and year');
  if (year.length < 4) return fail('Enter all 4 digits of the year');
  if (Number(year) < 1900) return fail('Year must be 1900 or later');

  // Date moves days that don't exist into the next month, such as 31 February to 3 March
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getDate() !== Number(day)) return fail('This date does not exist');

  const iso = `${year}-${month}-${day.padStart(2, '0')}`;
  return iso < today() ? iso : fail('Date of birth must be in the past');
});
