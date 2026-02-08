import { useState } from 'react';
import { useLabels, useCreateLabel, useUpdateLabel, useDeleteLabel, useUsedLabels, useUnusedLabels } from '@/hooks/useLabels';
import { LabelForm } from '@/components/forms/LabelForm';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { LabelResponse } from '@/types/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

type Tab = 'all' | 'used' | 'unused';

export function Labels() {
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; label?: LabelResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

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
  };

  const handleUpdate = async (data: { name: string; color: string }) => {
    if (modal?.label) {
      await updateLabel.mutateAsync({ id: modal.label.id, body: data });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteLabel.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Labels</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          New Label
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4">
        {([
          { key: 'all' as Tab, label: 'All' },
          { key: 'used', label: 'Used' },
          { key: 'unused', label: 'Unused' },
        ] as { key: Tab; label: string }[]).map((t) => (
          <Button
            key={t.key}
            variant={tab === t.key ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setTab(t.key)}
            className="rounded-full"
          >
            {t.label}
          </Button>
        ))}
      </div>

      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search labels..."
        className="mb-4"
      />

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-7 w-20 rounded-full" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-lg border">
          <p className="text-muted-foreground text-sm">No labels found.</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {displayed.map((label) => (
            <div
              key={label.id}
              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-white text-sm font-medium"
              style={{ backgroundColor: label.color }}
            >
              {label.name}
              <div className="hidden group-hover:flex gap-1 ml-1">
                <button onClick={() => setModal({ type: 'edit', label })} className="text-white/70 hover:text-white text-xs">✎</button>
                <button onClick={() => setDeleteId(label.id)} className="text-white/70 hover:text-white text-xs">×</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {modal?.type === 'create' ? 'New Label' : 'Edit Label'}
            </DialogTitle>
          </DialogHeader>
          {modal && (
            <LabelForm
              initialData={modal.label}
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
        title="Delete Label"
        message="Are you sure you want to delete this label?"
      />
    </div>
  );
}
