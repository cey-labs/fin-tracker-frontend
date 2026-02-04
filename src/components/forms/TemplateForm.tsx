import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { templateSchema, TemplateFormData } from '../../schemas/templateSchema';
import { TemplateResponse } from '../../types/template';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useLabels } from '../../hooks/useLabels';
import { MultiSelect } from '../shared/MultiSelect';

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
        <input {...register('name')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
        <select {...register('recordType')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
          <option value="TRANSFER">Transfer</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Amount (optional)</label>
        <input {...register('amount', { valueAsNumber: true })} type="number" step="0.01" min="0.01" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Can be overridden at use time" />
      </div>

      {/* Account(s) */}
      {recordType !== 'TRANSFER' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Account (optional)</label>
          <select {...register('accountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Select account...</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
            ))}
          </select>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Account</label>
            <select {...register('accountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select...</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Account</label>
            <select {...register('toAccountId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select...</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            {errors.toAccountId && <p className="text-xs text-red-500 mt-1">{errors.toAccountId.message}</p>}
          </div>
        </div>
      )}

      {recordType !== 'TRANSFER' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select {...register('categoryId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Select category...</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Labels</label>
        <MultiSelect labels={labels} selectedIds={labelIds} onChange={(ids) => setValue('labelIds', ids)} />
      </div>

      {recordType !== 'TRANSFER' && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payer</label>
            <input {...register('payer')} className="w-full border rounded-md px-3 py-2 text-sm" placeholder="Optional" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
            <select {...register('paymentType')} className="w-full border rounded-md px-3 py-2 text-sm">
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
        <textarea {...register('note')} rows={2} className="w-full border rounded-md px-3 py-2 text-sm" placeholder="Optional note..." />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50">
          {initialData ? 'Save Changes' : 'Create Template'}
        </button>
      </div>
    </form>
  );
}
