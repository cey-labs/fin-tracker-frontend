import { z } from 'zod';
import { PaymentType } from '../types/enums';
import { optionalField, optionalText } from './optionalField';

export const templateSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
    recordType: z.enum(['EXPENSE', 'INCOME', 'TRANSFER']),
    amount: optionalField(z.number().positive('Amount must be positive')),
    accountId: optionalField(z.number()),
    toAccountId: optionalField(z.number()),
    categoryId: optionalField(z.number()),
    labelIds: z.array(z.number()).optional().default([]),
    note: optionalText(z.string().max(1000, 'Note must be at most 1000 characters')),
    payer: optionalText(z.string().max(100, 'Payer must be at most 100 characters')),
    paymentType: optionalField(z.enum(PaymentType)),
  })
  .superRefine((data, ctx) => {
    if (data.recordType === 'TRANSFER' && !data.toAccountId) {
      ctx.addIssue({ code: 'custom', path: ['toAccountId'], message: 'To account is required for transfers' });
    }
  });

export const templateUseSchema = z.object({
  amount: z.number().positive('Amount must be positive').optional(),
  recordDate: z.string().min(1, 'Date is required'),
  accountId: z.number().optional(),
  toAccountId: z.number().optional(),
});

export type TemplateFormInput = z.input<typeof templateSchema>;
export type TemplateFormData = z.infer<typeof templateSchema>;
export type TemplateUseFormData = z.infer<typeof templateUseSchema>;
