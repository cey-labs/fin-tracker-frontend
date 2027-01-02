import { z } from 'zod';
import { AccountType, CreditBalanceType, OverdraftBalanceType } from '../types/enums';
import { optionalField } from './optionalField';

const baseFields = {
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  accountType: z.enum([AccountType.GENERAL, AccountType.CREDIT_ACCOUNT, AccountType.OVERDRAFT_ACCOUNT]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color'),
  currency: z.string().min(3, 'Currency must be 3 characters').max(3, 'Currency must be 3 characters').toUpperCase(),
  excludeFromStatistics: z.boolean().optional().default(false),
};

export const accountCreateSchema = z
  .object({
    ...baseFields,
    initialAmount: optionalField(z.number()).transform((amount): number | undefined => amount ?? 0),
    creditCardLimit: optionalField(z.number()),
    creditDueDayOfMonth: optionalField(z.number().int().min(1).max(31)),
    creditBalanceType: optionalField(z.enum(CreditBalanceType)),
    overdraftLimit: optionalField(z.number()),
    overdraftDueDayOfMonth: optionalField(z.number().int().min(1).max(31)),
    overdraftBalanceType: optionalField(z.enum(OverdraftBalanceType)),
  })
  .superRefine((data, ctx) => {
    if (data.accountType === AccountType.CREDIT_ACCOUNT) {
      if (data.creditCardLimit === undefined || data.creditCardLimit === null) {
        ctx.addIssue({ code: 'custom', path: ['creditCardLimit'], message: 'Credit card limit is required' });
      }
    }
    if (data.accountType === AccountType.OVERDRAFT_ACCOUNT) {
      if (data.overdraftLimit === undefined || data.overdraftLimit === null) {
        ctx.addIssue({ code: 'custom', path: ['overdraftLimit'], message: 'Overdraft limit is required' });
      }
    }
  });

export const accountUpdateSchema = z
  .object({
    ...baseFields,
    creditCardLimit: optionalField(z.number()),
    creditDueDayOfMonth: optionalField(z.number().int().min(1).max(31)),
    creditBalanceType: optionalField(z.enum(CreditBalanceType)),
    overdraftLimit: optionalField(z.number()),
    overdraftDueDayOfMonth: optionalField(z.number().int().min(1).max(31)),
    overdraftBalanceType: optionalField(z.enum(OverdraftBalanceType)),
  })
  .superRefine((data, ctx) => {
    if (data.accountType === AccountType.CREDIT_ACCOUNT) {
      if (data.creditCardLimit === undefined || data.creditCardLimit === null) {
        ctx.addIssue({ code: 'custom', path: ['creditCardLimit'], message: 'Credit card limit is required' });
      }
    }
    if (data.accountType === AccountType.OVERDRAFT_ACCOUNT) {
      if (data.overdraftLimit === undefined || data.overdraftLimit === null) {
        ctx.addIssue({ code: 'custom', path: ['overdraftLimit'], message: 'Overdraft limit is required' });
      }
    }
  });

export type AccountFormInput = z.input<typeof accountCreateSchema> | z.input<typeof accountUpdateSchema>;
export type AccountCreateFormData = z.infer<typeof accountCreateSchema>;
export type AccountUpdateFormData = z.infer<typeof accountUpdateSchema>;
