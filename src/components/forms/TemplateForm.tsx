import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { templateSchema, TemplateFormData, TemplateFormInput } from '../../schemas/templateSchema';
import { TemplateResponse } from '../../types/template';
import { RecordType, paymentTypeLabels } from '../../types/enums';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useLabels } from '../../hooks/useLabels';
import { MultiSelect } from '../shared/MultiSelect';
import { Button } from '../ui/Button';
import { Input, Select, Textarea, Field } from '../ui/Input';
import { SegmentedControl } from '../ui/SegmentedControl';

interface TemplateFormProps {
  initialData?: TemplateResponse;
  onSubmit: (data: TemplateFormData) => Promise<void>;
  onCancel: () => void;
}

export function TemplateForm({ initialData, onSubmit, onCancel }: TemplateFormProps) {
  const { data: accounts } = useAccounts();
  const { data: allCategories } = useCategories();
  const { data: labels = [] } = useLabels();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TemplateFormInput, unknown, TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          recordType: initialData.recordType,
          amount: initialData.amount,
          accountId: initialData.accountId,
          toAccountId: initialData.toAccountId,
          categoryId: initialData.categoryId,
          labelIds: initialData.labels.map((l) => l.id),
          note: initialData.note,
          payer: initialData.payer,
          paymentType: initialData.paymentType,
        }
      : { recordType: 'EXPENSE', labelIds: [] },
  });

  const recordType = watch('recordType');
  const labelIds = watch('labelIds') || [];

  useEffect(() => {
    if (recordType === 'TRANSFER') {
      setValue('categoryId', undefined);
      setValue('payer', undefined);
      setValue('paymentType', undefined);
    } else {
      setValue('toAccountId', undefined);
    }
  }, [recordType, setValue]);

  const changeType = (type: RecordType) => {
    if (type === recordType) return;
    setValue('categoryId', undefined); // each category is for one type
    setValue('recordType', type, { shouldValidate: true });
  };

  // A select can only show its value once it has the options
  if (!accounts || !allCategories) return <div className="h-96 bg-line-soft rounded-card animate-pulse" />;

  const filteredCategories =
    recordType === 'TRANSFER' ? [] : allCategories.filter((c) => c.categoryType === recordType);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      <Field label="Template name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus placeholder="e.g. Monthly rent" invalid={!!errors.name} />
      </Field>

      <SegmentedControl<RecordType>
        options={[
          { value: 'EXPENSE', label: 'Expense' },
          { value: 'INCOME', label: 'Income' },
          { value: 'TRANSFER', label: 'Transfer' },
        ]}
        value={recordType}
        onChange={changeType}
      />

      <Field label="Amount" error={errors.amount?.message} hint="Optional — can be set when using the template">
        <Input
          {...register('amount', { valueAsNumber: true })}
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          invalid={!!errors.amount}
        />
      </Field>

      {recordType !== 'TRANSFER' ? (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Account">
            <Select {...register('accountId', { valueAsNumber: true })}>
              <option value="">Select account…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Category">
            <Select {...register('categoryId', { valueAsNumber: true })}>
              <option value="">Select category…</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field label="From account">
            <Select {...register('accountId', { valueAsNumber: true })}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="To account" error={errors.toAccountId?.message}>
            <Select {...register('toAccountId', { valueAsNumber: true })} invalid={!!errors.toAccountId}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      <Field group label="Labels">
        <MultiSelect labels={labels} selectedIds={labelIds} onChange={(ids) => setValue('labelIds', ids)} />
      </Field>

      {recordType !== 'TRANSFER' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Payer" error={errors.payer?.message}>
            <Input {...register('payer')} invalid={!!errors.payer} placeholder="Optional" />
          </Field>
          <Field label="Payment type">
            <Select {...register('paymentType')}>
              <option value="">Select…</option>
              {Object.entries(paymentTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      <Field label="Note" error={errors.note?.message}>
        <Textarea {...register('note')} invalid={!!errors.note} rows={2} placeholder="Optional note…" />
      </Field>

      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {initialData ? 'Save changes' : 'Create template'}
        </Button>
      </div>
    </form>
  );
}
