import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { FinancialRecordResponse } from '@/types/record';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CategoryBreakdownChartProps {
  records: FinancialRecordResponse[];
}

interface ChartEntry {
  name: string;
  value: number;
  color: string;
}

const FALLBACK_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1'];

export function CategoryBreakdownChart({ records }: CategoryBreakdownChartProps) {
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');

  const filtered = records.filter((r) => r.recordType === type && r.categoryName);

  const grouped = filtered.reduce<Record<string, number>>((acc, r) => {
    const name = r.categoryName!;
    acc[name] = (acc[name] || 0) + r.amount;
    return acc;
  }, {});

  const data: ChartEntry[] = Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({
      name,
      value,
      color: FALLBACK_COLORS[i % FALLBACK_COLORS.length],
    }));

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Category Breakdown</CardTitle>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={type === 'EXPENSE' ? 'destructive' : 'ghost'}
                onClick={() => setType('EXPENSE')}
                className="h-7 px-2 text-xs"
              >
                Expense
              </Button>
              <Button
                size="sm"
                variant={type === 'INCOME' ? 'default' : 'ghost'}
                onClick={() => setType('INCOME')}
                className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700"
              >
                Income
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">No {type.toLowerCase()} records with categories this period.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Category Breakdown</CardTitle>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={type === 'EXPENSE' ? 'destructive' : 'ghost'}
              onClick={() => setType('EXPENSE')}
              className="h-7 px-2 text-xs"
            >
              Expense
            </Button>
            <Button
              size="sm"
              variant={type === 'INCOME' ? 'default' : 'ghost'}
              onClick={() => setType('INCOME')}
              className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700"
            >
              Income
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-48 h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={35}>
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString(undefined, { minimumFractionDigits: 2 })} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {data.map((entry) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                <span className="text-sm flex-1 truncate">{entry.name}</span>
                <span className="text-sm font-medium">{entry.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
