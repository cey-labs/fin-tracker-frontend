import { z } from 'zod';
import { PaymentType } from '../types/enums';
import { optionalField, optionalText } from './optionalField';

export const recordSchema = z
  .object({
    recordType: z.enum(['EXPENSE', 'INCOME', 'TRANSFER']),
    accountId: optionalField(z.number()),
    toAccountId: optionalField(z.number()),
    amount: z.number().positive('Amount must be positive'),
    currency: z.string().min(3).max(3),
    recordDate: z.string().min(1, 'Date is required'),
    recordTime: optionalField(z.string()),
    categoryId: optionalField(z.number()),
    labelIds: z.array(z.number()).optional().default([]),
    note: optionalText(z.string().max(1000, 'Note must be at most 1000 characters')),
    payer: optionalText(z.string().max(100, 'Payer must be at most 100 characters')),
    paymentType: optionalField(z.nativeEnum(PaymentType)),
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
