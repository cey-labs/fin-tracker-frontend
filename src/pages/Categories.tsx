import { useState } from 'react';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/useCategories';
import { CategoryForm } from '@/components/forms/CategoryForm';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { CategoryResponse } from '@/types/category';
import { categoriesApi } from '@/api/endpoints/categories';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

type Tab = 'all' | 'expense' | 'income' | 'custom' | 'system';

export function Categories() {
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; category?: CategoryResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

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
    await createCategory.mutateAsync(data as any);
    setModal(null);
  };

  const handleUpdate = async (data: { name: string; categoryType: string; color: string; icon?: string }) => {
    if (modal?.category) {
      await updateCategory.mutateAsync({ id: modal.category.id, body: data as any });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteCategory.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'expense', label: 'Expense' },
    { key: 'income', label: 'Income' },
    { key: 'custom', label: 'Custom' },
    { key: 'system', label: 'System' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          New Category
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {tabs.map((t) => (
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
        placeholder="Search categories..."
        className="mb-4"
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-lg border">
          <p className="text-muted-foreground text-sm">No categories found.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map((cat) => (
            <div key={cat.id} className="flex items-center gap-3 bg-card border rounded-md px-4 py-3">
              <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="text-sm mr-1">{cat.icon}</span>
              <span className="flex-1 text-sm font-medium">{cat.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${cat.categoryType === 'EXPENSE' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {cat.categoryType.charAt(0) + cat.categoryType.slice(1).toLowerCase()}
              </span>
              {cat.isSystemDefault ? (
                <span className="text-xs text-muted-foreground italic">System</span>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setModal({ type: 'edit', category: cat })}
                    className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-primary"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(cat.id)}
                    className="h-auto py-0 px-2 text-xs text-muted-foreground hover:text-destructive"
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {modal?.type === 'create' ? 'New Category' : 'Edit Category'}
            </DialogTitle>
          </DialogHeader>
          {modal && (
            <CategoryForm
              initialData={modal.category}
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
        title="Delete Category"
        message="Are you sure you want to delete this category?"
      />
    </div>
  );
}
