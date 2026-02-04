import { useState } from 'react';
import { useLabels, useCreateLabel, useUpdateLabel, useDeleteLabel, useUsedLabels, useUnusedLabels } from '../hooks/useLabels';
import { LabelForm } from '../components/forms/LabelForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { LabelResponse } from '../types/label';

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
        <h1 className="text-2xl font-bold text-gray-900">Labels</h1>
        <button onClick={() => setModal({ type: 'create' })} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
          New Label
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4">
        {([
          { key: 'all' as Tab, label: 'All' },
          { key: 'used', label: 'Used' },
          { key: 'unused', label: 'Unused' },
        ] as { key: Tab; label: string }[]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              tab === t.key ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search labels..."
        className="w-full border rounded-md px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-7 w-20 bg-gray-100 rounded-full animate-pulse" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 text-sm">No labels found.</p>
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

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {modal.type === 'create' ? 'New Label' : 'Edit Label'}
            </h2>
            <LabelForm
              initialData={modal.label}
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
        title="Delete Label"
        message="Are you sure you want to delete this label?"
      />
    </div>
  );
}
