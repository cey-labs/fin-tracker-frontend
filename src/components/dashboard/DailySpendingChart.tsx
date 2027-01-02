import { useMemo } from 'react';
import { RecordSummaryResponse } from '../../types/record';
import { useUiStore } from '../../stores/uiStore';
import { Card } from '../ui/Card';

interface DailySpendingChartProps {
  dailyExpenses: RecordSummaryResponse['dailyExpenses'];
  /** Month being shown, as "YYYY-MM". */
  month: string;
}

export function DailySpendingChart({ dailyExpenses, month }: DailySpendingChartProps) {
  const privacy = useUiStore((s) => s.privacyMode);

  const bars = useMemo(() => {
    const [year, m] = month.split('-').map(Number);
    const daysInMonth = new Date(year, m, 0).getDate();
    const perDay = new Array<number>(daysInMonth).fill(0);
    for (const { date, total } of dailyExpenses) perDay[Number(date.slice(8, 10)) - 1] = total;
    const max = Math.max(...perDay, 1);
    return perDay.map((v, i) => ({ day: i + 1, value: v, pct: (v / max) * 100 }));
  }, [dailyExpenses, month]);

  const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleString(undefined, { month: 'short' });

  return (
    <Card className="p-[18px]">
      <div className="flex justify-between items-baseline mb-4">
        <h3 className="text-base font-semibold m-0">Daily spending</h3>
        <span className="text-xs text-muted">
          {monthLabel} 1 – {bars.length}
        </span>
      </div>
      <div className="flex items-end gap-1 sm:gap-1.5 h-[110px]">
        {bars.map((b) => (
          <div
            key={b.day}
            title={privacy ? undefined : `${monthLabel} ${b.day}: ${b.value.toFixed(2)}`}
            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0"
          >
            <div
              className="w-full max-w-[26px] rounded-t-[6px] rounded-b-[3px]"
              style={{
                height: `${b.pct}%`,
                minHeight: '2px',
                background: b.value > 0 ? 'var(--color-accent)' : 'var(--color-line-soft)',
              }}
            />
            <span className="text-[9px] text-faint tabular-nums leading-none h-[9px]">
              {b.day === 1 || b.day % 5 === 0 ? b.day : ''}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
