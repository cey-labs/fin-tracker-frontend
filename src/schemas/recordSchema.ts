import { z } from 'zod';

export const recordSchema = z
  .object({
    recordType: z.enum(['EXPENSE', 'INCOME', 'TRANSFER']),
    accountId: z.number().optional(),
    toAccountId: z.number().optional(),
    amount: z.number().positive('Amount must be positive'),
    currency: z.string().min(3).max(3),
    recordDate: z.string().min(1, 'Date is required'),
    recordTime: z.string().optional(),
    categoryId: z.number().optional(),
    labelIds: z.array(z.number()).optional().default([]),
    note: z.string().max(1000, 'Note must be at most 1000 characters').optional(),
    payer: z.string().max(100, 'Payer must be at most 100 characters').optional(),
    paymentType: z.enum(['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET', 'OTHER']).optional(),
    paymentStatus: z.enum(['CLEARED', 'PENDING', 'FAILED']).default('CLEARED'),
    canCreateTemplate: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.recordType === 'TRANSFER') {
      if (!data.accountId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['accountId'], message: 'From account is required' });
      }
      if (!data.toAccountId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['toAccountId'], message: 'To account is required' });
      }
      if (data.accountId && data.toAccountId && data.accountId === data.toAccountId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['toAccountId'], message: 'To account must differ from from account' });
      }
    } else {
      if (!data.accountId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['accountId'], message: 'Account is required' });
      }
      if (!data.categoryId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['categoryId'], message: 'Category is required' });
      }
    }
  });

export type RecordFormData = z.infer<typeof recordSchema>;
