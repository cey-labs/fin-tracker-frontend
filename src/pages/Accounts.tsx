import { useState } from 'react';
import { useAccounts, useCreateAccount, useUpdateAccount, useDeleteAccount } from '@/hooks/useAccounts';
import { AccountForm } from '@/components/forms/AccountForm';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { AccountResponse } from '@/types/account';
import { AccountCreateFormData, AccountUpdateFormData } from '@/schemas/accountSchema';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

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
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Accounts</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          New Account
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-lg border">
          <p className="text-muted-foreground text-sm">No accounts yet.</p>
          <p className="text-muted-foreground text-xs mt-1">Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => (
            <div key={account.id} className="bg-card rounded-lg border p-5 relative">
              <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-lg" style={{ backgroundColor: account.color }} />
              <div className="mt-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold">{account.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    account.accountType === 'GENERAL' ? 'bg-gray-100 text-gray-600' :
                    account.accountType === 'CREDIT_ACCOUNT' ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {account.accountType.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()).toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
                <p className="text-lg font-bold mt-2">
                  {account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  <span className="text-sm font-normal text-muted-foreground ml-1">{account.currency}</span>
                </p>
                {account.excludeFromStatistics && (
                  <p className="text-xs text-muted-foreground italic mt-1">Excluded from statistics</p>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="ghost" size="sm" onClick={() => setModal({ type: 'update', account })} className="flex-1 text-xs">Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteId(account.id)} className="flex-1 text-xs hover:text-destructive">Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {modal?.type === 'create' ? 'New Account' : 'Edit Account'}
            </DialogTitle>
          </DialogHeader>
          {modal && (
            <AccountForm
              mode={modal.type}
              initialData={modal.account}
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
        title="Delete Account"
        message="Are you sure you want to delete this account? All records linked to this account will be affected."
      />
    </div>
  );
}
