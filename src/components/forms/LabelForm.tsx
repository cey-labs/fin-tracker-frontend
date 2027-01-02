import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { labelSchema, LabelFormData } from '../../schemas/labelSchema';
import { LabelResponse } from '../../types/label';
import { ColorPicker } from '../shared/ColorPicker';
import { Button } from '../ui/Button';
import { Input, Field } from '../ui/Input';

interface LabelFormProps {
  initialData?: LabelResponse;
  onSubmit: (data: LabelFormData) => Promise<void>;
  onCancel: () => void;
}

export function LabelForm({ initialData, onSubmit, onCancel }: LabelFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LabelFormData>({
    resolver: zodResolver(labelSchema),
    defaultValues: initialData
      ? { name: initialData.name, color: initialData.color }
      : { color: '#7c5ce0' },
  });

  const color = watch('color');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      <Field label="Name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus placeholder="e.g. recurring" invalid={!!errors.name} />
      </Field>

      <Field group label="Color" error={errors.color?.message}>
        <ColorPicker color={color} onChange={(c) => setValue('color', c)} />
      </Field>

      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {initialData ? 'Save changes' : 'Create label'}
        </Button>
      </div>
    </form>
  );
}
