import { useMemo, useState } from 'react';
import { PieChart } from 'lucide-react';
import { FinancialRecordResponse } from '../../types/record';
import { useCategories } from '../../hooks/useCategories';
import { useUiStore } from '../../stores/uiStore';
import { Card } from '../ui/Card';
import { Amount } from '../ui/Amount';
import { SegmentedControl } from '../ui/SegmentedControl';
import { PALETTE } from '../../lib/palette';

interface CategoryBreakdownChartProps {
  records: FinancialRecordResponse[];
}

interface Slice {
  name: string;
  value: number;
  pct: number;
  color: string;
}

// 2px-equivalent surface gap between donut segments (in % of the circle).
const GAP = 1.2;

export function CategoryBreakdownChart({ records }: CategoryBreakdownChartProps) {
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const { data: categories = [] } = useCategories();
  const privacy = useUiStore((s) => s.privacyMode);

  const slices = useMemo<Slice[]>(() => {
    const colorByName = new Map(categories.map((c) => [c.name, c.color]));
    const grouped = new Map<string, number>();
    for (const r of records) {
      if (r.recordType !== type || !r.categoryName) continue;
      grouped.set(r.categoryName, (grouped.get(r.categoryName) ?? 0) + r.amount);
    }
    const total = [...grouped.values()].reduce((a, b) => a + b, 0);
    return [...grouped.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value,
        pct: total > 0 ? (value / total) * 100 : 0,
        color: colorByName.get(name) ?? PALETTE[i % PALETTE.length],
      }));
  }, [records, categories, type]);

  const total = slices.reduce((sum, s) => sum + s.value, 0);

  const donutBackground = useMemo(() => {
    if (slices.length === 0) return 'var(--color-line-soft)';
    if (slices.length === 1) return slices[0].color;
    const gap = Math.min(GAP, 100 / slices.length / 4);
    const stops: string[] = [];
    let at = 0;
    for (const s of slices) {
      const start = at + gap / 2;
      const end = at + s.pct - gap / 2;
      stops.push(`var(--color-surface) ${at}% ${start}%`);
      stops.push(`${s.color} ${start}% ${Math.max(end, start)}%`);
      stops.push(`var(--color-surface) ${Math.max(end, start)}% ${at + s.pct}%`);
      at += s.pct;
    }
    return `conic-gradient(${stops.join(', ')})`;
  }, [slices]);

  return (
    <Card className="p-[18px]">
      <div className="flex justify-between items-center mb-3.5 gap-3">
        <h3 className="text-base font-semibold m-0">Category breakdown</h3>
        <SegmentedControl
          options={[
            { value: 'EXPENSE', label: 'Expense' },
            { value: 'INCOME', label: 'Income' },
          ]}
          value={type}
          onChange={setType}
          className="w-[170px]"
        />
      </div>

      {slices.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-3">
            <PieChart size={20} />
          </div>
          <p className="text-[13px] text-muted m-0">
            No {type.toLowerCase()} records with categories this month.
          </p>
        </div>
      ) : (
        <div className="flex gap-6 items-center flex-wrap">
          <div className="relative w-[150px] h-[150px] flex-none">
            <div className="w-full h-full rounded-full" style={{ background: donutBackground }} />
            <div className="absolute inset-8 bg-surface rounded-full flex flex-col items-center justify-center gap-px p-1.5 box-border">
              <span className="text-[10px] text-muted font-semibold uppercase tracking-wider leading-none">
                {type === 'EXPENSE' ? 'Spent' : 'Earned'}
              </span>
              <span className="text-[15px] font-bold tracking-tight tabular-nums leading-tight whitespace-nowrap">
                {privacy ? '••••••' : total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-[200px] flex flex-col gap-[9px]">
            {slices.map((s) => (
              <div key={s.name} className="flex items-center gap-[9px]" title={`${s.name}: ${s.value.toFixed(2)}`}>
                <span className="w-[9px] h-[9px] rounded-full flex-none" style={{ backgroundColor: s.color }} />
                <span className="flex-1 text-[13px] truncate">{s.name}</span>
                <span className="text-xs text-muted tabular-nums">{s.pct.toFixed(0)}%</span>
                <Amount value={s.value} className="text-[13px] font-semibold" />
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
