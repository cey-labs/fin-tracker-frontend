import { useState, useMemo } from 'react';
import { useRecords } from '@/hooks/useRecords';
import { useAccounts } from '@/hooks/useAccounts';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { CategoryBreakdownChart } from '@/components/dashboard/CategoryBreakdownChart';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with month selector */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-auto"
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
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Account Balances</CardTitle>
          </CardHeader>
          <CardContent>
            {accounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No accounts yet.</p>
            ) : (
              <div className="space-y-3">
                {accounts.map((a) => {
                  const maxBalance = Math.max(...accounts.map((acc) => Math.abs(acc.balance)), 1);
                  const pct = (Math.abs(a.balance) / maxBalance) * 100;
                  return (
                    <div key={a.id} className={a.excludeFromStatistics ? 'opacity-50' : ''}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm">{a.name}</span>
                        <span className="text-sm font-semibold">
                          {a.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} {a.currency}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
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
          </CardContent>
        </Card>
      </div>

      {/* Recent Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Recent Records</CardTitle>
        </CardHeader>
        <CardContent>
          {recentRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground">No records this month.</p>
          ) : (
            <div className="space-y-3">
              {recentRecords.map((r) => (
                <div key={r.id} className="flex items-center gap-3">
                  <StatusBadge type="recordType" value={r.recordType} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">
                      {r.categoryName || r.accountName}
                    </p>
                    <p className="text-xs text-muted-foreground">{r.accountName}{r.recordType === 'TRANSFER' ? ` → ${r.toAccountName}` : ''}</p>
                  </div>
                  <p className={`text-sm font-semibold ${r.recordType === 'INCOME' ? 'text-green-600' : r.recordType === 'EXPENSE' ? 'text-red-600' : 'text-foreground'}`}>
                    {r.recordType === 'INCOME' ? '+' : r.recordType === 'EXPENSE' ? '-' : ''}
                    {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
