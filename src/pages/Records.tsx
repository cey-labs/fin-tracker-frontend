import { useState } from 'react';
import { useRecords, useCreateRecord, useUpdateRecord, useDeleteRecord } from '@/hooks/useRecords';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { RecordForm } from '@/components/forms/RecordForm';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FinancialRecordResponse, RecordFilters } from '@/types/record';
import { RecordFormData } from '@/schemas/recordSchema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function Records() {
  const [filters, setFilters] = useState<RecordFilters>({});
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; record?: FinancialRecordResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: records = [], isLoading } = useRecords(filters);
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const createRecord = useCreateRecord();
  const updateRecord = useUpdateRecord();
  const deleteRecord = useDeleteRecord();

  const handleCreate = async (data: RecordFormData) => {
    await createRecord.mutateAsync({
      accountId: data.accountId!,
      amount: data.amount,
      currency: data.currency,
      recordType: data.recordType,
      categoryId: data.categoryId,
      labelIds: data.labelIds,
      note: data.note,
      payer: data.payer,
      paymentType: data.paymentType,
      paymentStatus: data.paymentStatus,
      recordDate: data.recordDate,
      recordTime: data.recordTime,
      toAccountId: data.toAccountId,
      canCreateTemplate: data.canCreateTemplate,
    });
    setModal(null);
  };

  const handleUpdate = async (data: RecordFormData) => {
    if (modal?.record) {
      await updateRecord.mutateAsync({
        id: modal.record.id,
        body: {
          accountId: data.accountId!,
          amount: data.amount,
          currency: data.currency,
          recordType: data.recordType,
          categoryId: data.categoryId,
          labelIds: data.labelIds,
          note: data.note,
          payer: data.payer,
          paymentType: data.paymentType,
          paymentStatus: data.paymentStatus,
          recordDate: data.recordDate,
          recordTime: data.recordTime,
          toAccountId: data.toAccountId,
        },
      });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteRecord.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Records</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          New Record
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-card border rounded-lg p-4 mb-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Select
            value={filters.accountId?.toString() ?? ''}
            onValueChange={(value) => setFilters({ ...filters, accountId: value ? Number(value) : undefined })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Accounts" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id.toString()}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.categoryId?.toString() ?? ''}
            onValueChange={(value) => setFilters({ ...filters, categoryId: value ? Number(value) : undefined })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.recordType ?? ''}
            onValueChange={(value) => setFilters({ ...filters, recordType: (value || undefined) as any })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EXPENSE">Expense</SelectItem>
              <SelectItem value="INCOME">Income</SelectItem>
              <SelectItem value="TRANSFER">Transfer</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-2">
            <Input
              type="date"
              value={filters.startDate ?? ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value || undefined })}
              className="flex-1 min-w-0"
            />
            <Input
              type="date"
              value={filters.endDate ?? ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value || undefined })}
              className="flex-1 min-w-0"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 rounded" />)}
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-lg border">
          <p className="text-muted-foreground text-sm">No records found.</p>
          <p className="text-muted-foreground/70 text-xs mt-1">Create one to get started.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Account</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Labels</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3 text-muted-foreground">{r.recordDate}</td>
                    <td className="px-4 py-3"><StatusBadge type="recordType" value={r.recordType} /></td>
                    <td className="px-4 py-3">
                      {r.recordType === 'TRANSFER' ? `${r.accountName} → ${r.toAccountName}` : r.accountName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.categoryName || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {r.labels.map((l) => (
                          <span key={l.id} className="text-xs px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: l.color }}>{l.name}</span>
                        ))}
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-foreground/70'}`}>
                      {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {r.currency}
                    </td>
                    <td className="px-4 py-3"><StatusBadge type="paymentStatus" value={r.paymentStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setModal({ type: 'edit', record: r })} className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-primary">
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteId(r.id)} className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-destructive">
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="md:hidden divide-y">
            {records.map((r) => (
              <div key={r.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge type="recordType" value={r.recordType} />
                      {r.createdFromTemplate && <span className="text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded">Template</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{r.accountName}{r.recordType === 'TRANSFER' ? ` → ${r.toAccountName}` : ''}</p>
                    {r.categoryName && <p className="text-xs text-muted-foreground/70">{r.categoryName}</p>}
                  </div>
                  <p className={`font-semibold text-sm ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-foreground/70'}`}>
                    {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {r.currency}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{r.recordDate}</span>
                  <div className="flex gap-3">
                    <Button variant="ghost" size="sm" onClick={() => setModal({ type: 'edit', record: r })} className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-primary">
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(r.id)} className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-destructive">
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {modal?.type === 'create' ? 'New Record' : 'Edit Record'}
            </DialogTitle>
          </DialogHeader>
          {modal && (
            <RecordForm
              mode={modal.type}
              record={modal.record}
              onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
              onCancel={() => setModal(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Record"
        message="Are you sure you want to delete this record?"
      />
    </div>
  );
}
