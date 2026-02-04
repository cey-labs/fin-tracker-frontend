import { z } from 'zod';
import { AccountType } from '../types/enums';

const baseFields = {
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  accountType: z.enum([AccountType.GENERAL, AccountType.CREDIT_ACCOUNT, AccountType.OVERDRAFT_ACCOUNT]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color'),
  currency: z.string().min(3, 'Currency must be 3 characters').max(3, 'Currency must be 3 characters'),
  excludeFromStatistics: z.boolean().optional().default(false),
};

export const accountCreateSchema = z
  .object({
    ...baseFields,
    initialAmount: z.number().optional(),
    creditCardLimit: z.number().optional(),
    creditDueDayOfMonth: z.number().int().min(1).max(31).optional(),
    creditBalanceType: z.enum(['AVAILABLE_CREDIT', 'CURRENT_BALANCE']).optional(),
    overdraftLimit: z.number().optional(),
    overdraftDueDayOfMonth: z.number().int().min(1).max(31).optional(),
    overdraftBalanceType: z.enum(['AVAILABLE_OVERDRAFT', 'CURRENT_BALANCE']).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.accountType === AccountType.CREDIT_ACCOUNT) {
      if (data.creditCardLimit === undefined || data.creditCardLimit === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['creditCardLimit'], message: 'Credit card limit is required' });
      }
    }
    if (data.accountType === AccountType.OVERDRAFT_ACCOUNT) {
      if (data.overdraftLimit === undefined || data.overdraftLimit === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['overdraftLimit'], message: 'Overdraft limit is required' });
      }
    }
  });

export const accountUpdateSchema = z
  .object({
    ...baseFields,
    creditCardLimit: z.number().optional(),
    creditDueDayOfMonth: z.number().int().min(1).max(31).optional(),
    creditBalanceType: z.enum(['AVAILABLE_CREDIT', 'CURRENT_BALANCE']).optional(),
    overdraftLimit: z.number().optional(),
    overdraftDueDayOfMonth: z.number().int().min(1).max(31).optional(),
    overdraftBalanceType: z.enum(['AVAILABLE_OVERDRAFT', 'CURRENT_BALANCE']).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.accountType === AccountType.CREDIT_ACCOUNT) {
      if (data.creditCardLimit === undefined || data.creditCardLimit === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['creditCardLimit'], message: 'Credit card limit is required' });
      }
    }
    if (data.accountType === AccountType.OVERDRAFT_ACCOUNT) {
      if (data.overdraftLimit === undefined || data.overdraftLimit === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['overdraftLimit'], message: 'Overdraft limit is required' });
      }
    }
  });

export type AccountCreateFormData = z.infer<typeof accountCreateSchema>;
export type AccountUpdateFormData = z.infer<typeof accountUpdateSchema>;
