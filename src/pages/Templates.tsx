import { useState } from 'react';
import { useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate, useUseTemplate } from '../hooks/useTemplates';
import { TemplateForm } from '../components/forms/TemplateForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { StatusBadge } from '../components/shared/StatusBadge';
import { TemplateResponse } from '../types/template';
import { TemplateFormData } from '../schemas/templateSchema';

export function Templates() {
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; template?: TemplateResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [useTemplateModal, setUseTemplateModal] = useState<TemplateResponse | null>(null);
  const [useDate, setUseDate] = useState(new Date().toISOString().split('T')[0]);
  const [useAmount, setUseAmount] = useState('');

  const { data: templates = [], isLoading } = useTemplates();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();
  const useTemplate = useUseTemplate();

  const displayed = search.length > 0
    ? templates.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    : templates;

  const handleCreate = async (data: TemplateFormData) => {
    await createTemplate.mutateAsync(data as any);
    setModal(null);
  };

  const handleUpdate = async (data: TemplateFormData) => {
    if (modal?.template) {
      await updateTemplate.mutateAsync({ id: modal.template.id, body: data as any });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteTemplate.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  const handleUse = async () => {
    if (useTemplateModal) {
      await useTemplate.mutateAsync({
        id: useTemplateModal.id,
        body: {
          recordDate: useDate,
          ...(useAmount ? { amount: Number(useAmount) } : {}),
        },
      });
      setUseTemplateModal(null);
      setUseAmount('');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
        <button onClick={() => setModal({ type: 'create' })} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
          New Template
        </button>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search templates..."
        className="w-full border rounded-md px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-40 bg-gray-100 rounded-lg animate-pulse" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border">
          <p className="text-gray-500 text-sm">No templates found.</p>
          <p className="text-gray-400 text-xs mt-1">Create one to speed up repeated entries.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((t) => (
            <div key={t.id} className="bg-white border rounded-lg p-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900">{t.name}</h3>
                <StatusBadge type="recordType" value={t.recordType} />
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                {t.amount && <p><span className="text-gray-400">Amount:</span> {t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>}
                {t.accountName && <p><span className="text-gray-400">Account:</span> {t.accountName}</p>}
                {t.categoryName && <p><span className="text-gray-400">Category:</span> {t.categoryName}</p>}
                {t.labels.length > 0 && (
                  <div className="flex gap-1 flex-wrap pt-1">
                    {t.labels.map((l) => (
                      <span key={l.id} className="text-xs px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: l.color }}>{l.name}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setUseTemplateModal(t); setUseAmount(t.amount?.toString() ?? ''); }} className="flex-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 rounded px-2 py-1.5 transition-colors">Use</button>
                <button onClick={() => setModal({ type: 'edit', template: t })} className="text-xs text-gray-400 hover:text-indigo-600">Edit</button>
                <button onClick={() => setDeleteId(t.id)} className="text-xs text-gray-400 hover:text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {modal.type === 'create' ? 'New Template' : 'Edit Template'}
            </h2>
            <TemplateForm
              initialData={modal.template}
              onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
              onCancel={() => setModal(null)}
            />
          </div>
        </div>
      )}

      {/* Use Template Modal */}
      {useTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setUseTemplateModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Use Template</h2>
            <p className="text-sm text-gray-500 mb-4">{useTemplateModal.name}</p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={useAmount}
                  onChange={(e) => setUseAmount(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  placeholder="Amount"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={useDate}
                  onChange={(e) => setUseDate(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setUseTemplateModal(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
              <button onClick={handleUse} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create Record</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        message="Are you sure you want to delete this template?"
      />
    </div>
  );
}
