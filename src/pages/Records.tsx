import { useState } from 'react';
import { useRecords, useCreateRecord, useUpdateRecord, useDeleteRecord } from '../hooks/useRecords';
import { useAccounts } from '../hooks/useAccounts';
import { useCategories } from '../hooks/useCategories';
import { RecordForm } from '../components/forms/RecordForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { StatusBadge } from '../components/shared/StatusBadge';
import { FinancialRecordResponse, RecordFilters } from '../types/record';
import { RecordFormData } from '../schemas/recordSchema';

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
        <h1 className="text-2xl font-bold text-gray-900">Records</h1>
        <button onClick={() => setModal({ type: 'create' })} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
          New Record
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-lg p-4 mb-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <select value={filters.accountId ?? ''} onChange={(e) => setFilters({ ...filters, accountId: e.target.value ? Number(e.target.value) : undefined })} className="border rounded-md px-3 py-2 text-sm">
            <option value="">All Accounts</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select value={filters.categoryId ?? ''} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value ? Number(e.target.value) : undefined })} className="border rounded-md px-3 py-2 text-sm">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filters.recordType ?? ''} onChange={(e) => setFilters({ ...filters, recordType: (e.target.value || undefined) as any })} className="border rounded-md px-3 py-2 text-sm">
            <option value="">All Types</option>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
            <option value="TRANSFER">Transfer</option>
          </select>
          <div className="flex gap-2">
            <input type="date" value={filters.startDate ?? ''} onChange={(e) => setFilters({ ...filters, startDate: e.target.value || undefined })} className="border rounded-md px-2 py-2 text-sm flex-1 min-w-0" />
            <input type="date" value={filters.endDate ?? ''} onChange={(e) => setFilters({ ...filters, endDate: e.target.value || undefined })} className="border rounded-md px-2 py-2 text-sm flex-1 min-w-0" />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-14 bg-gray-100 rounded animate-pulse" />)}
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border">
          <p className="text-gray-500 text-sm">No records found.</p>
          <p className="text-gray-400 text-xs mt-1">Create one to get started.</p>
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Account</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Labels</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{r.recordDate}</td>
                    <td className="px-4 py-3"><StatusBadge type="recordType" value={r.recordType} /></td>
                    <td className="px-4 py-3 text-gray-800">
                      {r.recordType === 'TRANSFER' ? `${r.accountName} → ${r.toAccountName}` : r.accountName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.categoryName || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {r.labels.map((l) => (
                          <span key={l.id} className="text-xs px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: l.color }}>{l.name}</span>
                        ))}
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-gray-700'}`}>
                      {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {r.currency}
                    </td>
                    <td className="px-4 py-3"><StatusBadge type="paymentStatus" value={r.paymentStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => setModal({ type: 'edit', record: r })} className="text-xs text-gray-400 hover:text-indigo-600">Edit</button>
                        <button onClick={() => setDeleteId(r.id)} className="text-xs text-gray-400 hover:text-red-600">Delete</button>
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
                      {r.createdFromTemplate && <span className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Template</span>}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{r.accountName}{r.recordType === 'TRANSFER' ? ` → ${r.toAccountName}` : ''}</p>
                    {r.categoryName && <p className="text-xs text-gray-400">{r.categoryName}</p>}
                  </div>
                  <p className={`font-semibold text-sm ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-gray-700'}`}>
                    {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {r.currency}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{r.recordDate}</span>
                  <div className="flex gap-3">
                    <button onClick={() => setModal({ type: 'edit', record: r })} className="text-xs text-gray-400 hover:text-indigo-600">Edit</button>
                    <button onClick={() => setDeleteId(r.id)} className="text-xs text-gray-400 hover:text-red-600">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {modal.type === 'create' ? 'New Record' : 'Edit Record'}
            </h2>
            <RecordForm
              mode={modal.type}
              record={modal.record}
              onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
              onCancel={() => setModal(null)}
            />
          </div>
        </div>
      )}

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
