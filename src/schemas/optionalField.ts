import { z } from 'zod';

const isBlank = (value: unknown) => value === '' || value === null || Number.isNaN(value);

/**
 * An optional form field that treats every kind of blank as "not provided": '' from an empty
 * select or input, NaN from an empty `valueAsNumber` field, and null from the API when editing.
 */
export const optionalField = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value: z.input<T> | '' | null | undefined) => (isBlank(value) ? undefined : value), schema.optional());

/** Like optionalField, but keeps '' so that clearing the text while editing is saved. */
export const optionalText = (schema: z.ZodString) =>
  z.preprocess((value: string | null | undefined) => value ?? undefined, schema.optional());
