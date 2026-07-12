import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { templateSchema, TemplateFormData } from '../../schemas/templateSchema';
import { TemplateResponse } from '../../types/template';
import { RecordType } from '../../types/enums';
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
  const { data: accounts = [] } = useAccounts();
  const { data: allCategories = [] } = useCategories();
  const { data: labels = [] } = useLabels();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TemplateFormData>({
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

  const filteredCategories =
    recordType === 'TRANSFER' ? [] : allCategories.filter((c) => c.categoryType === recordType);

  useEffect(() => {
    if (recordType === 'TRANSFER') {
      setValue('categoryId', undefined);
      setValue('payer', undefined);
      setValue('paymentType', undefined);
    } else {
      setValue('toAccountId', undefined);
    }
  }, [recordType, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      <Field label="Template name" error={errors.name?.message}>
        <Input {...register('name')} placeholder="e.g. Monthly rent" invalid={!!errors.name} />
      </Field>

      <SegmentedControl<RecordType>
        options={[
          { value: 'EXPENSE', label: 'Expense' },
          { value: 'INCOME', label: 'Income' },
          { value: 'TRANSFER', label: 'Transfer' },
        ]}
        value={recordType}
        onChange={(v) => setValue('recordType', v, { shouldValidate: true })}
      />

      <Field label="Amount" error={errors.amount?.message} hint="Optional — can be set when using the template">
        <Input
          {...register('amount', { setValueAs: (v) => (v === '' || v === null ? undefined : Number(v)) })}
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
            <Select {...register('accountId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}>
              <option value="">Select account…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Category">
            <Select {...register('categoryId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}>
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
            <Select {...register('accountId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="To account" error={errors.toAccountId?.message}>
            <Select {...register('toAccountId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })} invalid={!!errors.toAccountId}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      <Field label="Labels">
        <MultiSelect labels={labels} selectedIds={labelIds} onChange={(ids) => setValue('labelIds', ids)} />
      </Field>

      {recordType !== 'TRANSFER' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Payer">
            <Input {...register('payer')} placeholder="Optional" />
          </Field>
          <Field label="Payment type">
            <Select {...register('paymentType', { setValueAs: (v) => (v === '' ? undefined : v) })}>
              <option value="">Select…</option>
              <option value="CASH">Cash</option>
              <option value="CREDIT_CARD">Credit card</option>
              <option value="DEBIT_CARD">Debit card</option>
              <option value="BANK_TRANSFER">Bank transfer</option>
              <option value="DIGITAL_WALLET">Digital wallet</option>
              <option value="OTHER">Other</option>
            </Select>
          </Field>
        </div>
      )}

      <Field label="Note">
        <Textarea {...register('note')} rows={2} placeholder="Optional note…" />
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
