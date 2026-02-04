import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recordSchema, RecordFormData } from '../../schemas/recordSchema';
import { FinancialRecordResponse } from '../../types/record';
import { TemplateResponse } from '../../types/template';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useLabels } from '../../hooks/useLabels';
import { MultiSelect } from '../shared/MultiSelect';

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
      currency: record.currency,
      recordDate: record.recordDate,
      recordTime: record.recordTime,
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
      currency: 'USD',
      recordDate: new Date().toISOString().split('T')[0],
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
    recordDate: new Date().toISOString().split('T')[0],
    currency: 'USD',
    paymentStatus: 'CLEARED',
    labelIds: [],
    canCreateTemplate: false,
  };
}

export function RecordForm({ mode, record, template, onSubmit, onCancel }: RecordFormProps) {
  const { data: accounts = [] } = useAccounts();
  const { data: allCategories = [] } = useCategories();
  const { data: labels = [] } = useLabels();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: getDefaults(mode, record, template) as RecordFormData,
  });

  const recordType = watch('recordType');
  const labelIds = watch('labelIds') || [];

  // Filter categories based on recordType
  const filteredCategories =
    recordType === 'TRANSFER'
      ? []
      : allCategories.filter((c) => c.categoryType === recordType);

  // Reset conditional fields when recordType changes
  useEffect(() => {
    if (recordType === 'TRANSFER') {
      setValue('categoryId', undefined);
      setValue('payer', undefined);
      setValue('paymentType', undefined);
    } else {
      setValue('toAccountId', undefined);
    }
  }, [recordType, setValue]);

  // Lock fields in template mode
  const isTemplateMode = mode === 'template';
  const lockableFields = isTemplateMode;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Record Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
        <select {...register('recordType')} disabled={lockableFields} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100">
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
          <option value="TRANSFER">Transfer</option>
        </select>
      </div>

      {/* Amount & Currency row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
          <input {...register('amount', { valueAsNumber: true })} type="number" step="0.01" min="0.01" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
          <input {...register('currency')} maxLength={3} className="w-full border rounded-md px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
      </div>

      {/* Account(s) */}
      {recordType !== 'TRANSFER' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Account</label>
          <select {...register('accountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Select account...</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
            ))}
          </select>
          {errors.accountId && <p className="text-xs text-red-500 mt-1">{errors.accountId.message}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Account</label>
            <select {...register('accountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Select...</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            {errors.accountId && <p className="text-xs text-red-500 mt-1">{errors.accountId.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Account</label>
            <select {...register('toAccountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Select...</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            {errors.toAccountId && <p className="text-xs text-red-500 mt-1">{errors.toAccountId.message}</p>}
          </div>
        </div>
      )}

      {/* Category (hidden for transfers) */}
      {recordType !== 'TRANSFER' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select {...register('categoryId', { valueAsNumber: true })} disabled={lockableFields} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100">
            <option value="">Select category...</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId.message}</p>}
        </div>
      )}

      {/* Date & Time */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input {...register('recordDate')} type="date" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          {errors.recordDate && <p className="text-xs text-red-500 mt-1">{errors.recordDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
          <input {...register('recordTime')} type="time" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
      </div>

      {/* Labels */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Labels</label>
        <MultiSelect labels={labels} selectedIds={labelIds} onChange={(ids) => setValue('labelIds', ids)} />
      </div>

      {/* Payment Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
        <select {...register('paymentStatus')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="CLEARED">Cleared</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      {/* Payer & Payment Type (hidden for transfers) */}
      {recordType !== 'TRANSFER' && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payer</label>
            <input {...register('payer')} disabled={lockableFields} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100" placeholder="Optional" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
            <select {...register('paymentType')} disabled={lockableFields} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100">
              <option value="">Select...</option>
              <option value="CASH">Cash</option>
              <option value="CREDIT_CARD">Credit Card</option>
              <option value="DEBIT_CARD">Debit Card</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="DIGITAL_WALLET">Digital Wallet</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>
      )}

      {/* Note */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
        <textarea {...register('note')} rows={2} disabled={lockableFields} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100" placeholder="Optional note..." />
      </div>

      {/* Save as template (create mode only) */}
      {mode === 'create' && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input {...register('canCreateTemplate')} type="checkbox" className="rounded" />
          <span className="text-sm text-gray-600">Save as template after creation</span>
        </label>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50">
          {mode === 'create' ? 'Create Record' : mode === 'edit' ? 'Save Changes' : 'Create from Template'}
        </button>
      </div>
    </form>
  );
}
