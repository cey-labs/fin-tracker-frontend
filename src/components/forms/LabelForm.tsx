import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { labelSchema, LabelFormData } from '@/schemas/labelSchema';
import { LabelResponse } from '@/types/label';
import { ColorPicker } from '@/components/shared/ColorPicker';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

interface LabelFormProps {
  initialData?: LabelResponse;
  onSubmit: (data: LabelFormData) => Promise<void>;
  onCancel: () => void;
}

export function LabelForm({ initialData, onSubmit, onCancel }: LabelFormProps) {
  const form = useForm<LabelFormData>({
    resolver: zodResolver(labelSchema),
    defaultValues: initialData
      ? { name: initialData.name, color: initialData.color }
      : { color: '#8b5cf6' },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Color</FormLabel>
              <FormControl>
                <ColorPicker color={field.value} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {initialData ? 'Save Changes' : 'Create Label'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
