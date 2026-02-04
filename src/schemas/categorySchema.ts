import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  categoryType: z.enum(['INCOME', 'EXPENSE']),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color'),
  icon: z.string().optional(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
