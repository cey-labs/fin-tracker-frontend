import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recordSchema, RecordFormData } from '@/schemas/recordSchema';
import { FinancialRecordResponse } from '@/types/record';
import { TemplateResponse } from '@/types/template';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { useLabels } from '@/hooks/useLabels';
import { MultiSelect } from '@/components/shared/MultiSelect';
import { Form, FormField, FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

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

  const form = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: getDefaults(mode, record, template) as RecordFormData,
  });

  const recordType = form.watch('recordType');
  const labelIds = form.watch('labelIds') || [];

  // Filter categories based on recordType
  const filteredCategories =
    recordType === 'TRANSFER'
      ? []
      : allCategories.filter((c) => c.categoryType === recordType);

  // Reset conditional fields when recordType changes
  useEffect(() => {
    if (recordType === 'TRANSFER') {
      form.setValue('categoryId', undefined);
      form.setValue('payer', undefined);
      form.setValue('paymentType', undefined);
    } else {
      form.setValue('toAccountId', undefined);
    }
  }, [recordType, form]);

  // Lock fields in template mode
  const isTemplateMode = mode === 'template';
  const lockableFields = isTemplateMode;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Record Type */}
        <FormField
          control={form.control}
          name="recordType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={lockableFields}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Amount & Currency row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div>
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <FormControl>
                    <Input
                      maxLength={3}
                      className="uppercase"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Account(s) */}
        {recordType !== 'TRANSFER' ? (
          <FormField
            control={form.control}
            name="accountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {accounts.map((a) => (
                      <SelectItem key={a.id} value={a.id.toString()}>
                        {a.name} ({a.currency})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="accountId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>From Account</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {accounts.map((a) => (
                        <SelectItem key={a.id} value={a.id.toString()}>
                          {a.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="toAccountId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>To Account</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {accounts.map((a) => (
                        <SelectItem key={a.id} value={a.id.toString()}>
                          {a.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Category (hidden for transfers) */}
        {recordType !== 'TRANSFER' && (
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  value={field.value?.toString()}
                  disabled={lockableFields}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredCategories.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.icon ? `${c.icon} ` : ''}{c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="recordDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="recordTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Labels */}
        <FormField
          control={form.control}
          name="labelIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Labels</FormLabel>
              <FormControl>
                <MultiSelect
                  labels={labels}
                  selectedIds={labelIds}
                  onChange={(ids) => field.onChange(ids)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Payment Status */}
        <FormField
          control={form.control}
          name="paymentStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Payment Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="CLEARED">Cleared</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Payer & Payment Type (hidden for transfers) */}
        {recordType !== 'TRANSFER' && (
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="payer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payer</FormLabel>
                  <FormControl>
                    <Input placeholder="Optional" {...field} disabled={lockableFields} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={lockableFields}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                      <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                      <SelectItem value="DIGITAL_WALLET">Digital Wallet</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Note */}
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note</FormLabel>
              <FormControl>
                <Textarea
                  rows={2}
                  placeholder="Optional note..."
                  {...field}
                  disabled={lockableFields}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Save as template (create mode only) */}
        {mode === 'create' && (
          <FormField
            control={form.control}
            name="canCreateTemplate"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormControl>
                  <input
                    type="checkbox"
                    className="rounded"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="!mt-0 text-sm text-gray-600 cursor-pointer">
                  Save as template after creation
                </FormLabel>
              </FormItem>
            )}
          />
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {mode === 'create' ? 'Create Record' : mode === 'edit' ? 'Save Changes' : 'Create from Template'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
