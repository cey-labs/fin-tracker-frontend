import { FormEvent, useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import { useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate, useUseTemplate } from '../hooks/useTemplates';
import { useAccounts } from '../hooks/useAccounts';
import { useUiStore } from '../stores/uiStore';
import { today } from '../lib/date';
import { TemplateForm } from '../components/forms/TemplateForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Amount } from '../components/ui/Amount';
import { Input, Select, Field } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { TemplateResponse } from '../types/template';
import { TemplateFormData } from '../schemas/templateSchema';

export function Templates() {
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; template?: TemplateResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [useTemplateModal, setUseTemplateModal] = useState<TemplateResponse | null>(null);
  const [useDate, setUseDate] = useState(today);
  const [useAmount, setUseAmount] = useState('');
  const [useAccountId, setUseAccountId] = useState('');
  const showToast = useUiStore((s) => s.showToast);

  const { data: templates = [], isLoading } = useTemplates();
  const { data: accounts = [] } = useAccounts();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();
  const useTemplate = useUseTemplate();

  const displayed = search.length > 0
    ? templates.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    : templates;

  const handleCreate = async (data: TemplateFormData) => {
    await createTemplate.mutateAsync(data as never);
    setModal(null);
    showToast('Template created');
  };

  const handleUpdate = async (data: TemplateFormData) => {
    if (modal?.template) {
      await updateTemplate.mutateAsync({ id: modal.template.id, body: data as never });
      setModal(null);
      showToast('Template updated');
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteTemplate.mutateAsync(deleteId);
      setDeleteId(null);
      showToast('Template deleted');
    }
  };

  const handleUse = async (e: FormEvent) => {
    e.preventDefault();
    if (useTemplateModal) {
      await useTemplate.mutateAsync({
        id: useTemplateModal.id,
        body: {
          recordDate: useDate,
          amount: Number(useAmount),
          ...(useTemplateModal.accountId ? {} : { accountId: Number(useAccountId) }),
        },
      });
      setUseTemplateModal(null);
      showToast('Record created from template');
    }
  };

  return (
    <div className="max-w-[900px] mx-auto">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-[22px] font-bold tracking-tight m-0">Templates</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={14} strokeWidth={2.5} />
          New template
        </Button>
      </div>

      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search templates…"
        aria-label="Search templates"
        className="mb-3.5"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 bg-line-soft rounded-card animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No templates found"
          description="Templates speed up repeated entries like rent or a salary."
          action={
            <Button onClick={() => setModal({ type: 'create' })}>
              <Plus size={14} strokeWidth={2.5} />
              New template
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {displayed.map((t) => (
            <Card key={t.id} className="p-[18px] flex flex-col">
              <div className="flex justify-between items-start gap-2 mb-2.5">
                <h3 className="text-sm font-semibold m-0">{t.name}</h3>
                <StatusBadge type="recordType" value={t.recordType} />
              </div>
              <div className="text-[13px] text-muted flex flex-col gap-[3px] flex-1">
                <div>
                  <span className="text-faint">Amount:</span>{' '}
                  {t.amount != null ? (
                    <Amount value={t.amount} className="text-ink font-semibold" />
                  ) : (
                    '—'
                  )}
                </div>
                <div><span className="text-faint">Account:</span> {t.accountName || '—'}</div>
                <div><span className="text-faint">Category:</span> {t.categoryName || '—'}</div>
                {t.labels.length > 0 && (
                  <div className="flex gap-1 flex-wrap pt-1">
                    {t.labels.map((l) => (
                      <span key={l.id} className="text-[11px] font-semibold px-2 py-[3px] rounded-md bg-line-soft text-muted">
                        {l.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-3.5">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 bg-accent-soft text-accent hover:bg-accent hover:text-white"
                  onClick={() => {
                    setUseTemplateModal(t);
                    setUseAmount(t.amount?.toString() ?? '');
                    setUseDate(today());
                    setUseAccountId('');
                  }}
                >
                  Use template
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setModal({ type: 'edit', template: t })}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:text-danger hover:bg-danger-soft"
                  onClick={() => setDeleteId(t.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'New template' : 'Edit template'}
      >
        {modal && (
          <TemplateForm
            initialData={modal.template}
            onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <Modal
        isOpen={useTemplateModal !== null}
        onClose={() => setUseTemplateModal(null)}
        title="Use template"
        subtitle={useTemplateModal?.name}
        maxWidth="max-w-[360px]"
      >
        <form onSubmit={handleUse} className="grid gap-3.5">
          <Field label="Amount">
            <Input
              autoFocus
              required
              type="number"
              step="0.01"
              min="0.01"
              value={useAmount}
              onChange={(e) => setUseAmount(e.target.value)}
              placeholder="0.00"
            />
          </Field>
          {useTemplateModal && !useTemplateModal.accountId && (
            <Field label="Account">
              <Select required value={useAccountId} onChange={(e) => setUseAccountId(e.target.value)}>
                <option value="">Select account…</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Date">
            <Input required type="date" value={useDate} onChange={(e) => setUseDate(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2.5 pt-1">
            <Button variant="ghost" onClick={() => setUseTemplateModal(null)}>Cancel</Button>
            <Button type="submit" disabled={useTemplate.isPending}>Create record</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete template"
        message="Are you sure you want to delete this template?"
      />
    </div>
  );
}
