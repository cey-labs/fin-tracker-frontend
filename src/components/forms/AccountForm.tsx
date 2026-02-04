import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountCreateSchema, accountUpdateSchema, AccountCreateFormData, AccountUpdateFormData } from '../../schemas/accountSchema';
import { AccountResponse } from '../../types/account';
import { AccountType } from '../../types/enums';
import { ColorPicker } from '../shared/ColorPicker';

type FormData = AccountCreateFormData | AccountUpdateFormData;

interface AccountFormProps {
  mode: 'create' | 'update';
  initialData?: AccountResponse;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function AccountForm({ mode, initialData, onSubmit, onCancel, isLoading }: AccountFormProps) {
  const schema = mode === 'create' ? accountCreateSchema : accountUpdateSchema;
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          accountType: initialData.accountType,
          color: initialData.color,
          currency: initialData.currency,
          excludeFromStatistics: initialData.excludeFromStatistics,
          creditCardLimit: initialData.creditCardLimit,
          creditDueDayOfMonth: initialData.creditDueDayOfMonth,
          creditBalanceType: initialData.creditBalanceType,
          overdraftLimit: initialData.overdraftLimit,
          overdraftDueDayOfMonth: initialData.overdraftDueDayOfMonth,
          overdraftBalanceType: initialData.overdraftBalanceType,
        }
      : { accountType: AccountType.GENERAL, color: '#6366f1', currency: 'USD', excludeFromStatistics: false },
  });

  const accountType = watch('accountType');
  const color = watch('color');

  useEffect(() => {
    if (accountType !== AccountType.CREDIT_ACCOUNT) {
      setValue('creditCardLimit', undefined);
      setValue('creditDueDayOfMonth', undefined);
      setValue('creditBalanceType', undefined);
    }
    if (accountType !== AccountType.OVERDRAFT_ACCOUNT) {
      setValue('overdraftLimit', undefined);
      setValue('overdraftDueDayOfMonth', undefined);
      setValue('overdraftBalanceType', undefined);
    }
  }, [accountType, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
        <input {...register('name')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
        <select {...register('accountType')} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value={AccountType.GENERAL}>General</option>
          <option value={AccountType.CREDIT_ACCOUNT}>Credit Account</option>
          <option value={AccountType.OVERDRAFT_ACCOUNT}>Overdraft Account</option>
        </select>
      </div>

      {mode === 'create' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Initial Amount</label>
          <input {...register('initialAmount', { valueAsNumber: true })} type="number" step="0.01" min="0" className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="0.00" />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
          <input {...register('currency')} maxLength={3} className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase" placeholder="USD" />
          {errors.currency && <p className="text-xs text-red-500 mt-1">{errors.currency.message}</p>}
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input {...register('excludeFromStatistics')} type="checkbox" className="rounded" />
            <span className="text-sm text-gray-600">Exclude from stats</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
        <ColorPicker color={color} onChange={(c) => setValue('color', c)} />
        {errors.color && <p className="text-xs text-red-500 mt-1">{errors.color.message}</p>}
      </div>

      {/* Credit account fields */}
      {accountType === AccountType.CREDIT_ACCOUNT && (
        <div className="border rounded-md p-4 space-y-4 bg-gray-50">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Credit Details</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Credit Card Limit</label>
            <input {...register('creditCardLimit', { valueAsNumber: true })} type="number" step="0.01" min="0" className="w-full border rounded-md px-3 py-2 text-sm" />
            {errors.creditCardLimit && <p className="text-xs text-red-500 mt-1">{errors.creditCardLimit.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Day of Month</label>
              <input {...register('creditDueDayOfMonth', { valueAsNumber: true })} type="number" min="1" max="31" className="w-full border rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Balance Type</label>
              <select {...register('creditBalanceType')} className="w-full border rounded-md px-3 py-2 text-sm">
                <option value="">Select...</option>
                <option value="AVAILABLE_CREDIT">Available Credit</option>
                <option value="CURRENT_BALANCE">Current Balance</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Overdraft account fields */}
      {accountType === AccountType.OVERDRAFT_ACCOUNT && (
        <div className="border rounded-md p-4 space-y-4 bg-gray-50">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Overdraft Details</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Overdraft Limit</label>
            <input {...register('overdraftLimit', { valueAsNumber: true })} type="number" step="0.01" min="0" className="w-full border rounded-md px-3 py-2 text-sm" />
            {errors.overdraftLimit && <p className="text-xs text-red-500 mt-1">{errors.overdraftLimit.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Day of Month</label>
              <input {...register('overdraftDueDayOfMonth', { valueAsNumber: true })} type="number" min="1" max="31" className="w-full border rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Balance Type</label>
              <select {...register('overdraftBalanceType')} className="w-full border rounded-md px-3 py-2 text-sm">
                <option value="">Select...</option>
                <option value="AVAILABLE_OVERDRAFT">Available Overdraft</option>
                <option value="CURRENT_BALANCE">Current Balance</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors">Cancel</button>
        <button type="submit" disabled={isSubmitting || isLoading} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {mode === 'create' ? 'Create Account' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
