import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categorySchema, CategoryFormData, CategoryFormInput } from '../../schemas/categorySchema';
import { CategoryResponse } from '../../types/category';
import { ColorPicker } from '../shared/ColorPicker';
import { Button } from '../ui/Button';
import { Input, Select, Field } from '../ui/Input';

interface CategoryFormProps {
  initialData?: CategoryResponse;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  onCancel: () => void;
}

export function CategoryForm({ initialData, onSubmit, onCancel }: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormInput, unknown, CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialData
      ? { name: initialData.name, categoryType: initialData.categoryType, color: initialData.color, icon: initialData.icon }
      : { categoryType: 'EXPENSE', color: '#d6486a' },
  });

  const color = watch('color');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      <Field label="Name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus placeholder="e.g. Groceries" invalid={!!errors.name} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select {...register('categoryType')}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </Select>
        </Field>
        <Field label="Icon" error={errors.icon?.message}>
          <Input {...register('icon')} placeholder="e.g. 🛒" invalid={!!errors.icon} />
        </Field>
      </div>

      <Field group label="Color" error={errors.color?.message}>
        <ColorPicker color={color} onChange={(c) => setValue('color', c)} />
      </Field>

      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {initialData ? 'Save changes' : 'Create category'}
        </Button>
      </div>
    </form>
  );
}
