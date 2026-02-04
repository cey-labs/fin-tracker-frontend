import { useState, useMemo } from 'react';
import { useRecords } from '../hooks/useRecords';
import { useAccounts } from '../hooks/useAccounts';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { CategoryBreakdownChart } from '../components/dashboard/CategoryBreakdownChart';
import { StatusBadge } from '../components/shared/StatusBadge';

function getMonthRange(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const lastDay = new Date(year, date.getMonth() + 1, 0).getDate();
  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const { startDate, endDate } = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return getMonthRange(date);
  }, [selectedMonth]);

  const { data: records = [], isLoading: recordsLoading } = useRecords({ startDate, endDate });
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();

  const recentRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => (b.recordDate > a.recordDate ? 1 : -1))
      .slice(0, 5);
  }, [records]);

  if (recordsLoading || accountsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />)}
        </div>
        <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with month selector */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Summary cards */}
      <SummaryCards records={records} accounts={accounts} />

      {/* Charts + Account Balances row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CategoryBreakdownChart records={records} />
        </div>

        {/* Account Balances */}
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Account Balances</h3>
          {accounts.length === 0 ? (
            <p className="text-sm text-gray-400">No accounts yet.</p>
          ) : (
            <div className="space-y-3">
              {accounts.map((a) => {
                const maxBalance = Math.max(...accounts.map((acc) => Math.abs(acc.balance)), 1);
                const pct = (Math.abs(a.balance) / maxBalance) * 100;
                return (
                  <div key={a.id} className={a.excludeFromStatistics ? 'opacity-50' : ''}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{a.name}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {a.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} {a.currency}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: a.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Records */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Records</h3>
        {recentRecords.length === 0 ? (
          <p className="text-sm text-gray-400">No records this month.</p>
        ) : (
          <div className="space-y-3">
            {recentRecords.map((r) => (
              <div key={r.id} className="flex items-center gap-3">
                <StatusBadge type="recordType" value={r.recordType} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 truncate">
                    {r.categoryName || r.accountName}
                  </p>
                  <p className="text-xs text-gray-400">{r.accountName}{r.recordType === 'TRANSFER' ? ` → ${r.toAccountName}` : ''}</p>
                </div>
                <p className={`text-sm font-semibold ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-gray-700'}`}>
                  {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}
                  {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
