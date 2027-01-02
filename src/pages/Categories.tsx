import { useState } from 'react';
import { Plus, Shapes } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories';
import { useUiStore } from '../stores/uiStore';
import { categoriesApi } from '../api/endpoints/categories';
import { CategoryForm } from '../components/forms/CategoryForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { CategoryResponse } from '../types/category';
import { cn } from '../lib/cn';

type Tab = 'all' | 'expense' | 'income' | 'custom' | 'system';

const tabs: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
  { key: 'custom', label: 'Custom' },
  { key: 'system', label: 'System' },
];

export function Categories() {
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; category?: CategoryResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const showToast = useUiStore((s) => s.showToast);

  const allCategories = useCategories();
  const expenseCategories = useQuery({ queryKey: ['categories', 'expense'], queryFn: () => categoriesApi.getByType('expense') });
  const incomeCategories = useQuery({ queryKey: ['categories', 'income'], queryFn: () => categoriesApi.getByType('income') });
  const customCategories = useQuery({ queryKey: ['categories', 'custom'], queryFn: categoriesApi.getCustom });
  const systemCategories = useQuery({ queryKey: ['categories', 'system-defaults'], queryFn: categoriesApi.getSystemDefaults });

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const queryMap = { all: allCategories, expense: expenseCategories, income: incomeCategories, custom: customCategories, system: systemCategories };
  const rawData = queryMap[tab].data || [];
  const isLoading = queryMap[tab].isLoading;

  const displayed = search.length > 0
    ? rawData.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : rawData;

  const handleCreate = async (data: { name: string; categoryType: string; color: string; icon?: string }) => {
    await createCategory.mutateAsync(data as Parameters<typeof createCategory.mutateAsync>[0]);
    setModal(null);
    showToast('Category created');
  };

  const handleUpdate = async (data: { name: string; categoryType: string; color: string; icon?: string }) => {
    if (modal?.category) {
      await updateCategory.mutateAsync({ id: modal.category.id, body: data as never });
      setModal(null);
      showToast('Category updated');
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteCategory.mutateAsync(deleteId);
      setDeleteId(null);
      showToast('Category deleted');
    }
  };

  return (
    <div className="max-w-[800px] mx-auto">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-[22px] font-bold tracking-tight m-0">Categories</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={14} strokeWidth={2.5} />
          New category
        </Button>
      </div>

      <div className="flex gap-1.5 mb-3.5 flex-wrap">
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
        placeholder="Search categories…"
        aria-label="Search categories"
        className="mb-3.5"
      />

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-line-soft rounded-xl animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={Shapes}
          title="No categories found"
          description="Create a category to organise your records."
          action={
            <Button onClick={() => setModal({ type: 'create' })}>
              <Plus size={14} strokeWidth={2.5} />
              New category
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {displayed.map((cat) => (
            <Card key={cat.id} className="flex items-center gap-3 rounded-xl px-4 py-3">
              <span className="w-[11px] h-[11px] rounded-full flex-none" style={{ backgroundColor: cat.color }} />
              {cat.icon && <span className="text-sm">{cat.icon}</span>}
              <span className="flex-1 text-[13px] font-semibold truncate">{cat.name}</span>
              <Badge tone={cat.categoryType === 'EXPENSE' ? 'expense' : 'income'}>
                {cat.categoryType.charAt(0) + cat.categoryType.slice(1).toLowerCase()}
              </Badge>
              {cat.isSystemDefault ? (
                <span className="text-[11px] text-faint italic">System</span>
              ) : (
                <div className="flex gap-2.5">
                  <button onClick={() => setModal({ type: 'edit', category: cat })} className="text-xs font-semibold text-muted hover:text-accent bg-transparent border-none cursor-pointer p-0">Edit</button>
                  <button onClick={() => setDeleteId(cat.id)} className="text-xs font-semibold text-muted hover:text-danger bg-transparent border-none cursor-pointer p-0">Delete</button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'New category' : 'Edit category'}
        maxWidth="max-w-[400px]"
      >
        {modal && (
          <CategoryForm
            initialData={modal.category}
            onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete category"
        message="Are you sure you want to delete this category?"
      />
    </div>
  );
}
