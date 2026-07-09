import { FinancialRecordResponse } from '@/types/record';
import { AccountResponse } from '@/types/account';
import { Card } from '@/components/ui/card';

interface SummaryCardsProps {
  records: FinancialRecordResponse[];
  accounts: AccountResponse[];
}

export function SummaryCards({ records, accounts }: SummaryCardsProps) {
  const totalIncome = records
    .filter((r) => r.recordType === 'INCOME')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = records
    .filter((r) => r.recordType === 'EXPENSE')
    .reduce((sum, r) => sum + r.amount, 0);

  const net = totalIncome - totalExpense;

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const cards = [
    { label: 'Total Income', value: totalIncome, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    { label: 'Total Expense', value: totalExpense, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
    { label: 'Net', value: net, color: net >= 0 ? 'text-green-600' : 'text-red-600', bg: 'bg-muted/50', border: 'border-border' },
    { label: 'Total Balance', value: totalBalance, color: 'text-primary', bg: 'bg-primary/5', border: 'border-primary/20' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className={`${card.bg} ${card.border} p-4`}>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{card.label}</p>
          <p className={`text-xl font-bold mt-1 ${card.color}`}>
            {card.value < 0 ? '-' : ''}{Math.abs(card.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </Card>
      ))}
    </div>
  );
}
