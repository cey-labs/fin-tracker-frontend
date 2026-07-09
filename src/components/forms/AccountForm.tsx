import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountCreateSchema, accountUpdateSchema, AccountCreateFormData, AccountUpdateFormData } from '@/schemas/accountSchema';
import { AccountResponse } from '@/types/account';
import { AccountType } from '@/types/enums';
import { ColorPicker } from '@/components/shared/ColorPicker';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  const form = useForm<FormData>({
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

  const accountType = form.watch('accountType');

  useEffect(() => {
    if (accountType !== AccountType.CREDIT_ACCOUNT) {
      form.setValue('creditCardLimit', undefined);
      form.setValue('creditDueDayOfMonth', undefined);
      form.setValue('creditBalanceType', undefined);
    }
    if (accountType !== AccountType.OVERDRAFT_ACCOUNT) {
      form.setValue('overdraftLimit', undefined);
      form.setValue('overdraftDueDayOfMonth', undefined);
      form.setValue('overdraftBalanceType', undefined);
    }
  }, [accountType, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="accountType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={AccountType.GENERAL}>General</SelectItem>
                  <SelectItem value={AccountType.CREDIT_ACCOUNT}>Credit Account</SelectItem>
                  <SelectItem value={AccountType.OVERDRAFT_ACCOUNT}>Overdraft Account</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {mode === 'create' && (
          <FormField
            control={form.control}
            name="initialAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Initial Amount</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    {...field}
                    onChange={e => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={3} className="uppercase" placeholder="USD" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="excludeFromStatistics"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center space-x-2 space-y-0 self-end pb-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="font-normal">Exclude from stats</FormLabel>
              </FormItem>
            )}
          />
        </div>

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

        {/* Credit account fields */}
        {accountType === AccountType.CREDIT_ACCOUNT && (
          <div className="border rounded-md p-4 space-y-4 bg-muted/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Credit Details</p>

            <FormField
              control={form.control}
              name="creditCardLimit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Credit Card Limit</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      {...field}
                      onChange={e => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="creditDueDayOfMonth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Day of Month</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="31"
                        {...field}
                        onChange={e => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="creditBalanceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Balance Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="AVAILABLE_CREDIT">Available Credit</SelectItem>
                        <SelectItem value="CURRENT_BALANCE">Current Balance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {/* Overdraft account fields */}
        {accountType === AccountType.OVERDRAFT_ACCOUNT && (
          <div className="border rounded-md p-4 space-y-4 bg-muted/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Overdraft Details</p>

            <FormField
              control={form.control}
              name="overdraftLimit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Overdraft Limit</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      {...field}
                      onChange={e => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="overdraftDueDayOfMonth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Day of Month</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="31"
                        {...field}
                        onChange={e => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="overdraftBalanceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Balance Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="AVAILABLE_OVERDRAFT">Available Overdraft</SelectItem>
                        <SelectItem value="CURRENT_BALANCE">Current Balance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting || isLoading}>
            {mode === 'create' ? 'Create Account' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
