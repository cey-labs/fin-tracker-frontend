import { useState } from 'react';
import { useAccounts, useCreateAccount, useUpdateAccount, useDeleteAccount } from '../hooks/useAccounts';
import { AccountForm } from '../components/forms/AccountForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { AccountResponse } from '../types/account';
import { AccountCreateFormData, AccountUpdateFormData } from '../schemas/accountSchema';

export function Accounts() {
  const { data: accounts = [], isLoading } = useAccounts();
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();
  const deleteAccount = useDeleteAccount();

  const [modal, setModal] = useState<{ type: 'create' | 'update'; account?: AccountResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleCreate = async (data: AccountCreateFormData) => {
    await createAccount.mutateAsync(data);
    setModal(null);
  };

  const handleUpdate = async (data: AccountUpdateFormData) => {
    if (modal?.account) {
      await updateAccount.mutateAsync({ id: modal.account.id, body: data });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteAccount.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Accounts</h1>
        <button onClick={() => setModal({ type: 'create' })} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
          New Account
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border">
          <p className="text-gray-500 text-sm">No accounts yet.</p>
          <p className="text-gray-400 text-xs mt-1">Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => (
            <div key={account.id} className="bg-white rounded-lg border p-5 relative">
              <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-lg" style={{ backgroundColor: account.color }} />
              <div className="mt-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-gray-900">{account.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    account.accountType === 'GENERAL' ? 'bg-gray-100 text-gray-600' :
                    account.accountType === 'CREDIT_ACCOUNT' ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {account.accountType.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()).toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
                <p className="text-lg font-bold text-gray-800 mt-2">
                  {account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  <span className="text-sm font-normal text-gray-500 ml-1">{account.currency}</span>
                </p>
                {account.excludeFromStatistics && (
                  <p className="text-xs text-gray-400 italic mt-1">Excluded from statistics</p>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setModal({ type: 'update', account })} className="flex-1 text-xs text-gray-500 hover:text-indigo-600 transition-colors">Edit</button>
                <button onClick={() => setDeleteId(account.id)} className="flex-1 text-xs text-gray-500 hover:text-red-600 transition-colors">Delete</button>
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
              {modal.type === 'create' ? 'New Account' : 'Edit Account'}
            </h2>
            <AccountForm
              mode={modal.type}
              initialData={modal.account}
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
        title="Delete Account"
        message="Are you sure you want to delete this account? All records linked to this account will be affected."
      />
    </div>
  );
}
