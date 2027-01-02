import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { useRecordPage, useRecordSummary } from '../hooks/useRecords';
import { useAccounts } from '../hooks/useAccounts';
import { useUiStore } from '../stores/uiStore';
import { today } from '../lib/date';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { MonthPicker } from '../components/dashboard/MonthPicker';
import { CategoryBreakdownChart } from '../components/dashboard/CategoryBreakdownChart';
import { DailySpendingChart } from '../components/dashboard/DailySpendingChart';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Amount } from '../components/ui/Amount';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';

function getMonthRange(month: string) {
  const [year, m] = month.split('-').map(Number);
  const lastDay = new Date(year, m, 0).getDate();
  const mm = String(m).padStart(2, '0');
  return { startDate: `${year}-${mm}-01`, endDate: `${year}-${mm}-${String(lastDay).padStart(2, '0')}` };
}

export function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(() => today().slice(0, 7));
  const openNewRecord = useUiStore((s) => s.openNewRecord);

  const monthTitle = new Date(`${selectedMonth}-01T00:00:00`).toLocaleString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight m-0">Dashboard</h1>
          <p className="text-xs text-muted m-0 mt-0.5">{monthTitle}</p>
        </div>
        <div className="flex gap-2.5 items-center flex-wrap">
          <MonthPicker month={selectedMonth} onChange={setSelectedMonth} />
          <Button onClick={openNewRecord}>
            <Plus size={14} strokeWidth={2.5} />
            Add record
          </Button>
        </div>
      </div>

      <MonthOverview month={selectedMonth} />
    </div>
  );
}

/** Apart from the header, so that the month picker stays in place, and in focus, while a month loads. */
function MonthOverview({ month }: { month: string }) {
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);

  const { startDate, endDate } = useMemo(() => getMonthRange(month), [month]);
  const { data: summary } = useRecordSummary(startDate, endDate);
  const { data: recent, isPlaceholderData: isOtherMonth } = useRecordPage({ startDate, endDate }, 0, 5);
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();

  if (!summary || !recent || isOtherMonth || accountsLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[100px] bg-line-soft rounded-card animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-line-soft rounded-card animate-pulse" />
      </div>
    );
  }

  const countedAccounts = accounts.filter((a) => !a.excludeFromStatistics);
  const currencies = [...new Set([...countedAccounts, ...summary.totals].map((x) => x.currency))].sort();

  // A chart can only show one currency. Start with the one that has the most records.
  const recordCount = (currency: string) =>
    summary.totals.filter((t) => t.currency === currency).reduce((sum, t) => sum + t.recordCount, 0);
  const chartCurrency =
    selectedCurrency && currencies.includes(selectedCurrency)
      ? selectedCurrency
      : [...currencies].sort((a, b) => recordCount(b) - recordCount(a))[0];
  const inChart = (x: { currency: string }) => x.currency === chartCurrency;

  const showCurrency = new Set([...accounts, ...recent.items, ...summary.totals].map((x) => x.currency)).size > 1;
  const maxBalance = (currency: string) =>
    Math.max(...accounts.filter((a) => a.currency === currency).map((a) => Math.abs(a.balance)), 1);

  return (
    <div className="space-y-4">
      <SummaryCards totals={summary.totals} accounts={countedAccounts} currencies={currencies} />

      {currencies.length > 1 && (
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold text-muted">Charts in</span>
          <SegmentedControl
            options={currencies.map((c) => ({ value: c, label: c }))}
            value={chartCurrency}
            onChange={setSelectedCurrency}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <CategoryBreakdownChart categories={summary.categories.filter(inChart)} />
        </div>

        {/* Account balances */}
        <Card className="p-[18px]">
          <div className="flex justify-between items-center mb-3.5">
            <h3 className="text-base font-semibold m-0">Account balances</h3>
          </div>
          {accounts.length === 0 ? (
            <p className="text-[13px] text-faint m-0">No accounts yet.</p>
          ) : (
            <div className="flex flex-col gap-[13px]">
              {accounts.map((a) => (
                <div key={a.id} className={a.excludeFromStatistics ? 'opacity-50' : undefined}>
                  <div className="flex justify-between gap-2 text-[13px] mb-[5px]">
                    <span className="font-semibold truncate">{a.name}</span>
                    <Amount
                      value={a.balance}
                      currency={showCurrency ? a.currency : undefined}
                      colorNegative
                      className="flex-none"
                    />
                  </div>
                  <ProgressBar percent={(Math.abs(a.balance) / maxBalance(a.currency)) * 100} color={a.color} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DailySpendingChart dailyExpenses={summary.dailyExpenses.filter(inChart)} month={month} />

        {/* Recent records */}
        <Card className="p-[18px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-semibold m-0">Recent records</h3>
          </div>
          {recent.items.length === 0 ? (
            <p className="text-[13px] text-faint m-0">No records this month.</p>
          ) : (
            <div className="flex flex-col">
              {recent.items.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-[11px] py-[9px] border-b border-line-soft last:border-b-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium m-0 truncate">
                      {r.note || r.categoryName || r.accountName}
                    </p>
                    <p className="text-[11px] text-muted m-0">
                      {r.recordType === 'TRANSFER'
                        ? `${r.accountName} → ${r.toAccountName}`
                        : [r.categoryName, r.recordDate].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <Amount
                    value={r.amount}
                    currency={showCurrency ? r.currency : undefined}
                    type={r.recordType}
                    className="text-[13px] font-semibold flex-none"
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
