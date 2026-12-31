import { useState } from 'react';
import { Plus, Landmark } from 'lucide-react';
import { useAccounts, useCreateAccount, useUpdateAccount, useDeleteAccount } from '../hooks/useAccounts';
import { useUiStore } from '../stores/uiStore';
import { AccountForm } from '../components/forms/AccountForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Amount } from '../components/ui/Amount';
import { Badge, BadgeTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { AccountResponse } from '../types/account';
import { AccountType } from '../types/enums';
import { AccountCreateFormData, AccountUpdateFormData } from '../schemas/accountSchema';

const typeBadge: Record<AccountType, { label: string; tone: BadgeTone }> = {
  GENERAL: { label: 'General', tone: 'neutral' },
  CREDIT_ACCOUNT: { label: 'Credit', tone: 'transfer' },
  OVERDRAFT_ACCOUNT: { label: 'Overdraft', tone: 'warn' },
};

export function Accounts() {
  const { data: accounts = [], isLoading } = useAccounts();
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();
  const deleteAccount = useDeleteAccount();
  const showToast = useUiStore((s) => s.showToast);

  const [modal, setModal] = useState<{ type: 'create' | 'update'; account?: AccountResponse } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleCreate = async (data: AccountCreateFormData | AccountUpdateFormData) => {
    await createAccount.mutateAsync(data);
    setModal(null);
    showToast('Account created');
  };

  const handleUpdate = async (data: AccountUpdateFormData) => {
    if (modal?.account) {
      await updateAccount.mutateAsync({ id: modal.account.id, body: data });
      setModal(null);
      showToast('Account updated');
    }
  };

  const handleDelete = async () => {
    if (deleteId !== null) {
      await deleteAccount.mutateAsync(deleteId);
      setDeleteId(null);
      showToast('Account deleted');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-line-soft rounded-input animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-line-soft rounded-card animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-[22px] font-bold tracking-tight m-0">Accounts</h1>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={14} strokeWidth={2.5} />
          New account
        </Button>
      </div>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No accounts"
          description="Add a bank account or cash wallet to organise your money."
          action={
            <Button onClick={() => setModal({ type: 'create' })}>
              <Plus size={14} strokeWidth={2.5} />
              Add account
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {accounts.map((account) => (
            <Card key={account.id} className="p-[18px] relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[5px]" style={{ backgroundColor: account.color }} />
              <div className="flex justify-between items-start gap-2 mt-1">
                <h3 className="text-sm font-semibold m-0">{account.name}</h3>
                <Badge tone={typeBadge[account.accountType].tone} className="flex-none">
                  {typeBadge[account.accountType].label}
                </Badge>
              </div>
              <Amount
                value={account.balance}
                currency={account.currency}
                colorNegative
                className="block text-[22px] font-bold tracking-tight mt-2.5"
              />
              <p className="text-xs text-muted m-0 mt-0.5">
                {account.excludeFromStatistics ? 'Excluded from statistics' : ' '}
              </p>
              <div className="flex gap-2 mt-3.5">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setModal({ type: 'update', account })}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:text-danger hover:bg-danger-soft"
                  onClick={() => setDeleteId(account.id)}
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
        title={modal?.type === 'create' ? 'New account' : 'Edit account'}
      >
        {modal && (
          <AccountForm
            mode={modal.type}
            initialData={modal.account}
            onSubmit={modal.type === 'create' ? handleCreate : handleUpdate}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete account"
        message="Are you sure you want to delete this account? All records linked to this account will be affected."
      />
    </div>
  );
}
