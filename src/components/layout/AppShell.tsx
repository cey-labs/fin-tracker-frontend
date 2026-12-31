import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  List,
  Shapes,
  Tag,
  FileText,
  Settings,
  LogOut,
  Menu,
  Plus,
  Eye,
  EyeOff,
  LucideIcon,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { useLogout } from '../../hooks/useAuth';
import { useCreateRecord } from '../../hooks/useRecords';
import { RecordForm } from '../forms/RecordForm';
import { LoadErrorBoundary } from './LoadErrorBoundary';
import { RecordFormData } from '../../schemas/recordSchema';
import { Modal } from '../ui/Modal';
import { ToastHost } from '../ui/Toast';
import { cn } from '../../lib/cn';

const navItems: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/accounts', label: 'Accounts', icon: Landmark },
  { to: '/records', label: 'Records', icon: List },
  { to: '/categories', label: 'Categories', icon: Shapes },
  { to: '/labels', label: 'Labels', icon: Tag },
  { to: '/templates', label: 'Templates', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const bottomNavItems = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/records', label: 'Records', icon: List },
] as const;

const bottomNavItemsRight = [
  { to: '/accounts', label: 'Accounts', icon: Landmark },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const;

function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <div
      className={cn(
        'rounded-[10px] bg-accent text-white flex items-center justify-center font-extrabold',
        size === 'md' ? 'w-8 h-8 text-[15px]' : 'w-[26px] h-[26px] text-[13px]'
      )}
    >
      F
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const privacyMode = useUiStore((s) => s.privacyMode);
  const togglePrivacy = useUiStore((s) => s.togglePrivacy);
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout.mutate(undefined, { onSuccess: () => navigate('/login') });
  };

  return (
    <div className="w-[230px] bg-surface rounded-2xl shadow-card flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2.5 p-[18px]">
        <BrandMark />
        <h1 className="text-[15px] font-bold tracking-tight m-0">Fin Tracker</h1>
      </div>

      <nav className="flex-1 px-3 py-1.5 flex flex-col gap-[3px] overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-input text-[13px] no-underline transition-colors',
                isActive ? 'bg-accent-soft text-accent font-semibold' : 'text-muted font-medium hover:bg-bg'
              )
            }
          >
            <item.icon size={16} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line-soft px-4 py-3.5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-accent-soft text-accent flex items-center justify-center font-bold text-[13px] flex-none">
          {currentUser?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold m-0 truncate">{currentUser?.name}</p>
          <p className="text-[11px] text-muted m-0 truncate">{currentUser?.email}</p>
        </div>
        <button
          onClick={togglePrivacy}
          title={privacyMode ? 'Show amounts' : 'Hide amounts'}
          className="border-none bg-transparent text-muted hover:text-accent cursor-pointer flex p-0"
        >
          {privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <button
          onClick={handleLogout}
          title="Log out"
          className="border-none bg-transparent text-muted hover:text-danger cursor-pointer flex p-0"
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const newRecordOpen = useUiStore((s) => s.newRecordOpen);
  const openNewRecord = useUiStore((s) => s.openNewRecord);
  const closeNewRecord = useUiStore((s) => s.closeNewRecord);
  const showToast = useUiStore((s) => s.showToast);
  const createRecord = useCreateRecord();

  const handleCreateRecord = async (data: RecordFormData) => {
    await createRecord.mutateAsync({
      accountId: data.accountId!,
      amount: data.amount,
      currency: data.currency,
      recordType: data.recordType,
      categoryId: data.categoryId,
      labelIds: data.labelIds,
      note: data.note,
      payer: data.payer,
      paymentType: data.paymentType,
      paymentStatus: data.paymentStatus,
      recordDate: data.recordDate,
      recordTime: data.recordTime,
      toAccountId: data.toAccountId,
      canCreateTemplate: data.canCreateTemplate,
    });
    closeNewRecord();
    showToast('Record added');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-ink/40 z-40 lg:hidden" onClick={() => setDrawerOpen(false)} />
      )}

      {/* Sidebar: drawer on mobile, floating card on desktop */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 p-3 transition-transform duration-200',
          drawerOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:static lg:translate-x-0 lg:p-4 lg:pr-0'
        )}
      >
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-surface border-b border-line-soft">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="border-none bg-line-soft text-muted w-[34px] h-[34px] rounded-full cursor-pointer flex items-center justify-center"
          >
            <Menu size={16} />
          </button>
          <div className="flex items-center gap-2">
            <BrandMark size="sm" />
            <span className="text-[15px] font-bold tracking-tight">Fin Tracker</span>
          </div>
          <button
            onClick={openNewRecord}
            aria-label="Add record"
            className="ml-auto border-none bg-accent text-white w-[34px] h-[34px] rounded-full cursor-pointer flex items-center justify-center"
          >
            <Plus size={16} strokeWidth={2.5} />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div key={location.pathname} className="animate-fade-up max-w-[1100px] mx-auto">
            <LoadErrorBoundary>
              <Outlet />
            </LoadErrorBoundary>
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden flex bg-surface border-t border-line-soft px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]">
          {bottomNavItems.map((item) => (
            <BottomNavLink key={item.to} {...item} />
          ))}
          <button
            onClick={openNewRecord}
            aria-label="Add record"
            className="flex-1 flex items-center justify-center border-none bg-transparent cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center shadow-fab">
              <Plus size={20} strokeWidth={2.5} />
            </span>
          </button>
          {bottomNavItemsRight.map((item) => (
            <BottomNavLink key={item.to} {...item} />
          ))}
        </nav>
      </div>

      {/* Global new-record modal */}
      <Modal isOpen={newRecordOpen} onClose={closeNewRecord} title="Add record">
        {newRecordOpen && (
          <LoadErrorBoundary>
            <RecordForm mode="create" onSubmit={handleCreateRecord} onCancel={closeNewRecord} />
          </LoadErrorBoundary>
        )}
      </Modal>

      <ToastHost />
    </div>
  );
}

function BottomNavLink({ to, label, icon: Icon }: { to: string; label: string; icon: LucideIcon }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        cn(
          'flex-1 flex flex-col items-center gap-[3px] py-1.5 text-[10px] font-semibold no-underline',
          isActive ? 'text-accent' : 'text-faint'
        )
      }
    >
      <Icon size={19} />
      {label}
    </NavLink>
  );
}
