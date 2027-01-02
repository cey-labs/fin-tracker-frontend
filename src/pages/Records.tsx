import { useRef, useState } from 'react';
import { Plus, List } from 'lucide-react';
import { useRecordPage, useUpdateRecord, useDeleteRecord } from '../hooks/useRecords';
import { useAccounts } from '../hooks/useAccounts';
import { useCategories } from '../hooks/useCategories';
import { useUiStore } from '../stores/uiStore';
import { RecordForm } from '../components/forms/RecordForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Amount } from '../components/ui/Amount';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Pager } from '../components/ui/Pager';
import { FinancialRecordResponse, RecordFilters } from '../types/record';
import { isYearTyped } from '../lib/date';
import { RecordFormData } from '../schemas/recordSchema';

const th =
  'text-left text-[11px] font-semibold text-muted uppercase tracking-wider px-4 py-3 border-b border-line';
const td = 'px-4 py-[11px] border-b border-line-soft';

function DateFilter({ label, onChange }: { label: string; onChange: (date: string | undefined) => void }) {
  const [text, setText] = useState('');

  return (
    <label className="flex flex-1 items-center gap-2 min-w-0 text-xs font-semibold text-muted">
      {label}
      <Input
        type="date"
        value={text}
        onChange={(e) => {
          const date = e.target.value;
          setText(date);
          if (!date || isYearTyped(date)) onChange(date || undefined);
        }}
        className="flex-1 min-w-0 font-normal"
      />
    </label>
  );
}

export function Records() {
  const [filters, setFilters] = useState<RecordFilters>({});
  const [page, setPage] = useState(0);
  const [searchText, setSearchText] = useState('');
  const searchTimer = useRef<number | undefined>(undefined);
  const [editRecord, setEditRecord] = useState<FinancialRecordResponse | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, isPlaceholderData } = useRecordPage(filters, page);
  const records = data?.items ?? [];
  const totalItems = data?.totalItems ?? 0;
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const updateRecord = useUpdateRecord();
  const deleteRecord = useDeleteRecord();
  const openNewRecord = useUiStore((s) => s.openNewRecord);
  const showToast = useUiStore((s) => s.showToast);

  // Deleting the only record on the last page leaves that page empty, so go back to the one before it
  if (data && !isPlaceholderData && page > 0 && page >= data.totalPages) {
    setPage(Math.max(0, data.totalPages - 1));
  }

  const changeFilters = (changes: RecordFilters) => {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(0);
  };

  // Wait until typing pauses, instead of loading records for every letter
  const handleSearch = (text: string) => {
    setSearchText(text);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => changeFilters({ search: text.trim() || undefined }), 300);
  };

  const isFiltered = Object.values(filters).some((value) => value !== undefined);

  const handleUpdate = async (data: RecordFormData) => {
    if (!editRecord) return;
    await updateRecord.mutateAsync({
      id: editRecord.id,
      body: {
        accountId: data.accountId!,
        amount: data.amount,
        recordType: data.recordType,
        categoryId: data.categoryId,
        labelIds: data.labelIds,
        note: data.note,
        payer: data.payer,
        paymentType: data.paymentType ?? null, // null clears it; leaving it out would keep the old value
        paymentStatus: data.paymentStatus,
        recordDate: data.recordDate,
        recordTime: data.recordTime,
        toAccountId: data.toAccountId,
      },
    });
    setEditRecord(null);
    showToast('Record updated');
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteRecord.mutateAsync(deleteId);
      setDeleteId(null);
      showToast('Record deleted');
    }
  };

  const recordName = (r: FinancialRecordResponse) =>
    r.note || r.categoryName || (r.recordType === 'TRANSFER' ? 'Transfer' : r.accountName);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-[22px] font-bold tracking-tight m-0">Records</h1>
        <Button onClick={openNewRecord}>
          <Plus size={14} strokeWidth={2.5} />
          New record
        </Button>
      </div>

      {/* Filter bar */}
      <Card className="p-3.5 mb-3.5 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
        <Input
          type="search"
          value={searchText}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search notes and payers…"
          aria-label="Search notes and payers"
          className="col-span-full"
        />
        <Select
          aria-label="Account"
          value={filters.accountId ?? ''}
          onChange={(e) => changeFilters({ accountId: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">All accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
        <Select
          aria-label="Category"
          value={filters.categoryId ?? ''}
          onChange={(e) => changeFilters({ categoryId: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select
          aria-label="Type"
          className="col-span-2 lg:col-span-1"
          value={filters.recordType ?? ''}
          onChange={(e) => changeFilters({ recordType: (e.target.value || undefined) as RecordFilters['recordType'] })}
        >
          <option value="">All types</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
          <option value="TRANSFER">Transfer</option>
        </Select>
        <div className="col-span-full xl:col-span-2 flex flex-col sm:flex-row gap-2.5">
          <DateFilter label="From" onChange={(startDate) => changeFilters({ startDate })} />
          <DateFilter label="To" onChange={(endDate) => changeFilters({ endDate })} />
        </div>
        {filters.startDate && filters.endDate && filters.startDate > filters.endDate && (
          <p role="alert" className="col-span-full text-xs text-danger m-0">The From date is after the To date.</p>
        )}
      </Card>

      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 bg-line-soft rounded-card animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 && isFiltered ? (
        <EmptyState icon={List} title="No matching records" description="Try a different search or fewer filters." />
      ) : records.length === 0 ? (
        <EmptyState
          icon={List}
          title="No records found"
          description="Start tracking by adding your first income or expense record."
          action={
            <Button onClick={openNewRecord}>
              <Plus size={14} strokeWidth={2.5} />
              Add record
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    <th className={th}>Record</th>
                    <th className={th}>Category</th>
                    <th className={th}>Account</th>
                    <th className={th}>Type</th>
                    <th className={th}>Labels</th>
                    <th className={`${th} text-right`}>Amount</th>
                    <th className={th}>Status</th>
                    <th className={`${th} w-0`} />
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id} className="hover:bg-bg transition-colors [&:last-child>td]:border-b-0">
                      <td className={td}>
                        <div className="font-medium">{recordName(r)}</div>
                        <div className="text-[11px] text-muted">{r.recordDate}</div>
                      </td>
                      <td className={`${td} text-muted`}>{r.categoryName || '—'}</td>
                      <td className={td}>
                        {r.recordType === 'TRANSFER' ? `${r.accountName} → ${r.toAccountName}` : r.accountName}
                      </td>
                      <td className={td}>
                        <StatusBadge type="recordType" value={r.recordType} />
                      </td>
                      <td className={td}>
                        <div className="flex gap-1 flex-wrap">
                          {r.labels.map((l) => (
                            <span key={l.id} className="text-[11px] font-semibold px-2 py-[3px] rounded-md bg-line-soft text-muted">
                              {l.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className={`${td} text-right font-semibold`}>
                        <Amount value={r.amount} currency={r.currency} type={r.recordType} />
                      </td>
                      <td className={td}>
                        <StatusBadge type="paymentStatus" value={r.paymentStatus} />
                      </td>
                      <td className={td}>
                        <div className="flex gap-2.5 justify-end">
                          <button onClick={() => setEditRecord(r)} className="text-xs font-semibold text-muted hover:text-accent bg-transparent border-none cursor-pointer p-0">Edit</button>
                          <button onClick={() => setDeleteId(r.id)} className="text-xs font-semibold text-muted hover:text-danger bg-transparent border-none cursor-pointer p-0">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 text-xs text-muted">
              {totalItems} {totalItems === 1 ? 'record' : 'records'}
            </div>
          </Card>

          {/* Mobile card list */}
          <div className="md:hidden flex flex-col gap-2.5">
            {records.map((r) => (
              <Card key={r.id} className="p-3.5">
                <div className="flex justify-between items-start gap-2.5">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold m-0 truncate">{recordName(r)}</p>
                    <p className="text-[11px] text-muted m-0 mt-0.5">
                      {r.recordType === 'TRANSFER' ? `${r.accountName} → ${r.toAccountName}` : r.accountName} · {r.recordDate}
                    </p>
                  </div>
                  <Amount value={r.amount} currency={r.currency} type={r.recordType} className="text-[13px] font-semibold flex-none" />
                </div>
                <div className="flex justify-between items-center mt-2.5">
                  <div className="flex gap-1.5 items-center">
                    <StatusBadge type="recordType" value={r.recordType} />
                    <StatusBadge type="paymentStatus" value={r.paymentStatus} />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setEditRecord(r)} className="text-xs font-semibold text-muted bg-transparent border-none cursor-pointer p-0">Edit</button>
                    <button onClick={() => setDeleteId(r.id)} className="text-xs font-semibold text-muted bg-transparent border-none cursor-pointer p-0">Delete</button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Pager page={page} totalPages={data?.totalPages ?? 0} onChange={setPage} />
        </>
      )}

      <Modal isOpen={editRecord !== null} onClose={() => setEditRecord(null)} title="Edit record">
        {editRecord && (
          <RecordForm mode="edit" record={editRecord} onSubmit={handleUpdate} onCancel={() => setEditRecord(null)} />
        )}
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete record"
        message="Are you sure you want to delete this record?"
      />
    </div>
  );
}
