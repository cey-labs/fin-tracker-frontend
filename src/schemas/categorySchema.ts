import { z } from 'zod';
import { optionalText } from './optionalField';

export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  categoryType: z.enum(['INCOME', 'EXPENSE']),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color'),
  icon: optionalText(z.string().max(50, 'Icon must be at most 50 characters')),
});

export type CategoryFormInput = z.input<typeof categorySchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
