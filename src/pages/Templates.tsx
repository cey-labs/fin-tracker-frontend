import { useState } from 'react';
import { useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate, useUseTemplate } from '@/hooks/useTemplates';
import { TemplateForm } from '@/components/forms/TemplateForm';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TemplateResponse } from '@/types/template';
import { TemplateFormData } from '@/schemas/templateSchema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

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
        <h1 className="text-2xl font-bold">Templates</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          New Template
        </Button>
      </div>

      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search templates..."
        className="mb-4"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 rounded-lg" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-lg border">
          <p className="text-muted-foreground text-sm">No templates found.</p>
          <p className="text-muted-foreground/70 text-xs mt-1">Create one to speed up repeated entries.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((t) => (
            <div key={t.id} className="bg-card border rounded-lg p-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold">{t.name}</h3>
                <StatusBadge type="recordType" value={t.recordType} />
              </div>
              <div className="space-y-1 text-sm text-foreground">
                {t.amount && <p><span className="text-muted-foreground">Amount:</span> {t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>}
                {t.accountName && <p><span className="text-muted-foreground">Account:</span> {t.accountName}</p>}
                {t.categoryName && <p><span className="text-muted-foreground">Category:</span> {t.categoryName}</p>}
                {t.labels.length > 0 && (
                  <div className="flex gap-1 flex-wrap pt-1">
                    {t.labels.map((l) => (
                      <span key={l.id} className="text-xs px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: l.color }}>{l.name}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={() => { setUseTemplateModal(t); setUseAmount(t.amount?.toString() ?? ''); }}
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                >
                  Use
                </Button>
                <Button
                  onClick={() => setModal({ type: 'edit', template: t })}
                  variant="ghost"
                  size="sm"
                >
                  Edit
                </Button>
                <Button
                  onClick={() => setDeleteId(t.id)}
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {modal?.type === 'create' ? 'New Template' : 'Edit Template'}
            </DialogTitle>
          </DialogHeader>
          {modal && (
            <TemplateForm
              initialData={modal.template}
              onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
              onCancel={() => setModal(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Use Template Modal */}
      <Dialog open={!!useTemplateModal} onOpenChange={(open) => !open && setUseTemplateModal(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Use Template</DialogTitle>
          </DialogHeader>
          {useTemplateModal && (
            <>
              <p className="text-sm text-muted-foreground">{useTemplateModal.name}</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Amount</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={useAmount}
                    onChange={(e) => setUseAmount(e.target.value)}
                    placeholder="Amount"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <Input
                    type="date"
                    value={useDate}
                    onChange={(e) => setUseDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-2">
                <Button onClick={() => setUseTemplateModal(null)} variant="outline">
                  Cancel
                </Button>
                <Button onClick={handleUse}>
                  Create Record
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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
