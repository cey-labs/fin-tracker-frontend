import { useState } from 'react';
import { Plus, Tag, Pencil, X } from 'lucide-react';
import { useLabels, useCreateLabel, useUpdateLabel, useDeleteLabel, useUsedLabels, useUnusedLabels } from '../hooks/useLabels';
import { useUiStore } from '../stores/uiStore';
import { LabelForm } from '../components/forms/LabelForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { LabelResponse } from '../types/label';
import { cn } from '../lib/cn';

type Tab = 'all' | 'used' | 'unused';

const tabs: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'used', label: 'Used' },
  { key: 'unused', label: 'Unused' },
];

export function Labels() {
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; label?: LabelResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const showToast = useUiStore((s) => s.showToast);

  const allLabels = useLabels();
  const usedLabels = useUsedLabels();
  const unusedLabels = useUnusedLabels();
  const createLabel = useCreateLabel();
  const updateLabel = useUpdateLabel();
  const deleteLabel = useDeleteLabel();

  const queryMap = { all: allLabels, used: usedLabels, unused: unusedLabels };
  const rawData = queryMap[tab].data || [];
  const isLoading = queryMap[tab].isLoading;

  const displayed = search.length > 0
    ? rawData.filter((l) => l.name.toLowerCase().includes(search.toLowerCase()))
    : rawData;

  const handleCreate = async (data: { name: string; color: string }) => {
    await createLabel.mutateAsync(data);
    setModal(null);
    showToast('Label created');
  };

  const handleUpdate = async (data: { name: string; color: string }) => {
    if (modal?.label) {
      await updateLabel.mutateAsync({ id: modal.label.id, body: data });
      setModal(null);
      showToast('Label updated');
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteLabel.mutateAsync(deleteId);
      setDeleteId(null);
      showToast('Label deleted');
    }
  };

  return (
    <div className="max-w-[800px] mx-auto">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-[22px] font-bold tracking-tight m-0">Labels</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={14} strokeWidth={2.5} />
          New label
        </Button>
      </div>

      <div className="flex gap-1.5 mb-3.5">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'border-none rounded-full px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors',
              tab === t.key ? 'bg-accent-soft text-accent' : 'bg-transparent text-muted hover:bg-line-soft'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search labels…"
        aria-label="Search labels"
        className="mb-3.5"
      />

      {isLoading ? (
        <div className="flex flex-wrap gap-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 w-28 bg-line-soft rounded-full animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No labels found"
          description="Labels let you tag records across categories — like work, family or travel."
          action={
            <Button onClick={() => setModal({ type: 'create' })}>
              <Plus size={14} strokeWidth={2.5} />
              New label
            </Button>
          }
        />
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {displayed.map((label) => (
            <div
              key={label.id}
              className="inline-flex items-center gap-2 bg-surface rounded-full shadow-card py-2 pl-3.5 pr-2"
            >
              <span className="w-[9px] h-[9px] rounded-full" style={{ backgroundColor: label.color }} />
              <span className="text-[13px] font-semibold">{label.name}</span>
              <button
                onClick={() => setModal({ type: 'edit', label })}
                title="Edit"
                className="border-none bg-line-soft text-muted hover:text-accent w-[26px] h-[26px] rounded-full cursor-pointer inline-flex items-center justify-center transition-colors"
              >
                <Pencil size={12} />
              </button>
              <button
                onClick={() => setDeleteId(label.id)}
                title="Delete"
                className="border-none bg-line-soft text-muted hover:text-danger w-[26px] h-[26px] rounded-full cursor-pointer inline-flex items-center justify-center transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'New label' : 'Edit label'}
        maxWidth="max-w-[400px]"
      >
        {modal && (
          <LabelForm
            initialData={modal.label}
            onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete label"
        message="Are you sure you want to delete this label?"
      />
    </div>
  );
}
