import { useState } from 'react';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories';
import { CategoryForm } from '../components/forms/CategoryForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { CategoryResponse } from '../types/category';
import { categoriesApi } from '../api/endpoints/categories';
import { useQuery } from '@tanstack/react-query';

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
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <button onClick={() => setModal({ type: 'create' })} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
          New Category
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {tabs.map((t) => (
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

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search categories..."
        className="w-full border rounded-md px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 text-sm">No categories found.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map((cat) => (
            <div key={cat.id} className="flex items-center gap-3 bg-white border rounded-md px-4 py-3">
              <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="text-sm mr-1">{cat.icon}</span>
              <span className="flex-1 text-sm font-medium text-gray-800">{cat.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${cat.categoryType === 'EXPENSE' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {cat.categoryType.charAt(0) + cat.categoryType.slice(1).toLowerCase()}
              </span>
              {cat.isSystemDefault ? (
                <span className="text-xs text-gray-400 italic">System</span>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setModal({ type: 'edit', category: cat })} className="text-xs text-gray-400 hover:text-indigo-600">Edit</button>
                  <button onClick={() => setDeleteId(cat.id)} className="text-xs text-gray-400 hover:text-red-600">Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {modal.type === 'create' ? 'New Category' : 'Edit Category'}
            </h2>
            <CategoryForm
              initialData={modal.category}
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
        title="Delete Category"
        message="Are you sure you want to delete this category?"
      />
    </div>
  );
}
