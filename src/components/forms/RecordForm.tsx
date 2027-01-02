import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recordSchema, RecordFormData, RecordFormInput } from '../../schemas/recordSchema';
import { FinancialRecordResponse } from '../../types/record';
import { TemplateResponse } from '../../types/template';
import { RecordType, paymentTypeLabels } from '../../types/enums';
import { today } from '../../lib/date';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useLabels } from '../../hooks/useLabels';
import { MultiSelect } from '../shared/MultiSelect';
import { Button } from '../ui/Button';
import { Input, Select, Textarea, Field } from '../ui/Input';
import { SegmentedControl } from '../ui/SegmentedControl';

type FormMode = 'create' | 'edit' | 'template';

interface RecordFormProps {
  mode: FormMode;
  record?: FinancialRecordResponse;
  template?: TemplateResponse;
  onSubmit: (data: RecordFormData) => Promise<void>;
  onCancel: () => void;
}

function getDefaults(mode: FormMode, record?: FinancialRecordResponse, template?: TemplateResponse): Partial<RecordFormData> {
  if (mode === 'edit' && record) {
    return {
      recordType: record.recordType,
      accountId: record.accountId,
      toAccountId: record.toAccountId,
      amount: record.amount,
      recordDate: record.recordDate,
      recordTime: record.recordTime?.slice(0, 5), // the time input rejects seconds
      categoryId: record.categoryId,
      labelIds: record.labels.map((l) => l.id),
      note: record.note,
      payer: record.payer,
      paymentType: record.paymentType,
      paymentStatus: record.paymentStatus,
    };
  }
  if (mode === 'template' && template) {
    return {
      recordType: template.recordType,
      accountId: template.accountId,
      toAccountId: template.toAccountId,
      amount: template.amount,
      recordDate: today(),
      categoryId: template.categoryId,
      labelIds: template.labels.map((l) => l.id),
      note: template.note,
      payer: template.payer,
      paymentType: template.paymentType,
      paymentStatus: 'CLEARED',
    };
  }
  return {
    recordType: 'EXPENSE',
    recordDate: today(),
    paymentStatus: 'CLEARED',
    labelIds: [],
    canCreateTemplate: false,
  };
}

export function RecordForm({ mode, record, template, onSubmit, onCancel }: RecordFormProps) {
  const { data: accounts } = useAccounts();
  const { data: allCategories } = useCategories();
  const { data: labels = [] } = useLabels();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RecordFormInput, unknown, RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: getDefaults(mode, record, template) as RecordFormData,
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

  const isTemplateMode = mode === 'template';

  // A record is always in the currency of its account, and a transfer stays within one currency
  const currencyOf = (id: number | null | undefined) => accounts.find((a) => a.id === id)?.currency;
  const currency = currencyOf(Number(watch('accountId')));
  const toAccounts = currency ? accounts.filter((a) => a.currency === currency) : accounts;
  const accountField = register('accountId', {
    valueAsNumber: true,
    onChange: (e) => {
      const newCurrency = currencyOf(Number(e.target.value));
      const toCurrency = currencyOf(Number(getValues('toAccountId')));
      if (newCurrency && toCurrency && newCurrency !== toCurrency) setValue('toAccountId', undefined);
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      {/* Record type */}
      {isTemplateMode ? (
        <Field label="Type">
          <Input value={recordType.charAt(0) + recordType.slice(1).toLowerCase()} disabled />
        </Field>
      ) : (
        <SegmentedControl<RecordType>
          options={[
            { value: 'EXPENSE', label: 'Expense' },
            { value: 'INCOME', label: 'Income' },
            { value: 'TRANSFER', label: 'Transfer' },
          ]}
          value={recordType}
          onChange={changeType}
        />
      )}

      <Field label={currency ? `Amount (${currency})` : 'Amount'} error={errors.amount?.message}>
        <Input
          {...register('amount', { valueAsNumber: true })}
          autoFocus
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          invalid={!!errors.amount}
        />
      </Field>

      {recordType !== 'TRANSFER' ? (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Account" error={errors.accountId?.message}>
            <Select {...accountField} invalid={!!errors.accountId}>
              <option value="">Select account…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
              ))}
            </Select>
          </Field>
          <Field label="Category" error={errors.categoryId?.message}>
            <Select {...register('categoryId', { valueAsNumber: true })} disabled={isTemplateMode} invalid={!!errors.categoryId}>
              <option value="">Select category…</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field label="From account" error={errors.accountId?.message}>
            <Select {...accountField} invalid={!!errors.accountId}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
          <Field
            label="To account"
            error={errors.toAccountId?.message}
            hint={toAccounts.length < accounts.length ? `Only ${currency} accounts` : undefined}
          >
            <Select {...register('toAccountId', { valueAsNumber: true })} invalid={!!errors.toAccountId}>
              <option value="">Select…</option>
              {toAccounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Date" error={errors.recordDate?.message}>
          <Input {...register('recordDate')} type="date" invalid={!!errors.recordDate} />
        </Field>
        <Field label="Time">
          <Input {...register('recordTime')} type="time" />
        </Field>
      </div>

      <Field group label="Labels">
        <MultiSelect labels={labels} selectedIds={labelIds} onChange={(ids) => setValue('labelIds', ids)} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Payment status">
          <Select {...register('paymentStatus')}>
            <option value="CLEARED">Cleared</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </Select>
        </Field>
        {recordType !== 'TRANSFER' && (
          <Field label="Payment type">
            <Select {...register('paymentType')} disabled={isTemplateMode}>
              <option value="">Select…</option>
              {Object.entries(paymentTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      {recordType !== 'TRANSFER' && (
        <Field label="Payer" error={errors.payer?.message}>
          <Input {...register('payer')} invalid={!!errors.payer} disabled={isTemplateMode} placeholder="Optional" />
        </Field>
      )}

      <Field label="Note" error={errors.note?.message}>
        <Textarea {...register('note')} invalid={!!errors.note} rows={2} disabled={isTemplateMode} placeholder="e.g. Groceries at Keells" />
      </Field>

      {mode === 'create' && (
        <label className="flex items-center gap-2 cursor-pointer text-[13px]">
          <input {...register('canCreateTemplate')} type="checkbox" className="w-[15px] h-[15px]" />
          Save as template
        </label>
      )}

      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {mode === 'create' ? 'Save record' : mode === 'edit' ? 'Save changes' : 'Create record'}
        </Button>
      </div>
    </form>
  );
}
