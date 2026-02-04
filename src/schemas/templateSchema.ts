import { z } from 'zod';

export const templateSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
    recordType: z.enum(['EXPENSE', 'INCOME', 'TRANSFER']),
    amount: z.number().positive('Amount must be positive').optional(),
    accountId: z.number().optional(),
    toAccountId: z.number().optional(),
    categoryId: z.number().optional(),
    labelIds: z.array(z.number()).optional().default([]),
    note: z.string().max(1000).optional(),
    payer: z.string().max(100).optional(),
    paymentType: z.enum(['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'DIGITAL_WALLET', 'OTHER']).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.recordType === 'TRANSFER' && !data.toAccountId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['toAccountId'], message: 'To account is required for transfers' });
    }
  });

export const templateUseSchema = z.object({
  amount: z.number().positive('Amount must be positive').optional(),
  recordDate: z.string().min(1, 'Date is required'),
  accountId: z.number().optional(),
  toAccountId: z.number().optional(),
});

export type TemplateFormData = z.infer<typeof templateSchema>;
export type TemplateUseFormData = z.infer<typeof templateUseSchema>;
