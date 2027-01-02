import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountCreateSchema, accountUpdateSchema, AccountCreateFormData, AccountFormInput, AccountUpdateFormData } from '../../schemas/accountSchema';
import { AccountResponse } from '../../types/account';
import { AccountType } from '../../types/enums';
import { ColorPicker } from '../shared/ColorPicker';
import { Button } from '../ui/Button';
import { Input, Select, Field } from '../ui/Input';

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
  } = useForm<AccountFormInput, unknown, FormData>({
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
      : { accountType: AccountType.GENERAL, color: '#1a7f5a', currency: 'USD', excludeFromStatistics: false },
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
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3.5">
      <Field label="Account name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus placeholder="e.g. Commercial Bank — Savings" invalid={!!errors.name} />
      </Field>

      <Field label="Account type">
        <Select {...register('accountType')}>
          <option value={AccountType.GENERAL}>General</option>
          <option value={AccountType.CREDIT_ACCOUNT}>Credit account</option>
          <option value={AccountType.OVERDRAFT_ACCOUNT}>Overdraft account</option>
        </Select>
      </Field>

      {mode === 'create' && (
        <Field label="Initial amount">
          <Input {...register('initialAmount', { valueAsNumber: true })} type="number" step="0.01" min="0" placeholder="0.00" />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Currency" error={errors.currency?.message}>
          <Input {...register('currency')} maxLength={3} className="uppercase" placeholder="USD" invalid={!!errors.currency} />
        </Field>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 cursor-pointer text-[13px]">
            <input {...register('excludeFromStatistics')} type="checkbox" className="w-[15px] h-[15px]" />
            Exclude from stats
          </label>
        </div>
      </div>

      <Field group label="Color" error={errors.color?.message}>
        <ColorPicker color={color} onChange={(c) => setValue('color', c)} />
      </Field>

      {accountType === AccountType.CREDIT_ACCOUNT && (
        <div className="bg-line-soft rounded-input p-4 grid gap-3.5">
          <p className="text-[11px] font-semibold text-muted uppercase tracking-wider m-0">Credit details</p>
          <Field label="Credit card limit" error={errors.creditCardLimit?.message}>
            <Input {...register('creditCardLimit', { valueAsNumber: true })} type="number" step="0.01" min="0" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Due day of month">
              <Input {...register('creditDueDayOfMonth', { valueAsNumber: true })} type="number" min="1" max="31" />
            </Field>
            <Field label="Balance type">
              <Select {...register('creditBalanceType')}>
                <option value="">Select…</option>
                <option value="AVAILABLE_CREDIT">Available credit</option>
                <option value="CREDIT_BALANCE">Current balance</option>
              </Select>
            </Field>
          </div>
        </div>
      )}

      {accountType === AccountType.OVERDRAFT_ACCOUNT && (
        <div className="bg-line-soft rounded-input p-4 grid gap-3.5">
          <p className="text-[11px] font-semibold text-muted uppercase tracking-wider m-0">Overdraft details</p>
          <Field label="Overdraft limit" error={errors.overdraftLimit?.message}>
            <Input {...register('overdraftLimit', { valueAsNumber: true })} type="number" step="0.01" min="0" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Due day of month">
              <Input {...register('overdraftDueDayOfMonth', { valueAsNumber: true })} type="number" min="1" max="31" />
            </Field>
            <Field label="Balance type">
              <Select {...register('overdraftBalanceType')}>
                <option value="">Select…</option>
                <option value="AVAILABLE_BALANCE">Available overdraft</option>
                <option value="ACTUAL_BALANCE">Current balance</option>
              </Select>
            </Field>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting || isLoading}>
          {mode === 'create' ? 'Create account' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
