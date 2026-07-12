import { FinancialRecordResponse } from '../../types/record';
import { AccountResponse } from '../../types/account';
import { Card } from '../ui/Card';
import { Amount } from '../ui/Amount';
import { cn } from '../../lib/cn';

interface SummaryCardsProps {
  records: FinancialRecordResponse[];
  accounts: AccountResponse[];
}

export function SummaryCards({ records, accounts }: SummaryCardsProps) {
  const income = records.filter((r) => r.recordType === 'INCOME');
  const expense = records.filter((r) => r.recordType === 'EXPENSE');
  const totalIncome = income.reduce((sum, r) => sum + r.amount, 0);
  const totalExpense = expense.reduce((sum, r) => sum + r.amount, 0);
  const net = totalIncome - totalExpense;
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const tiles = [
    {
      label: 'Total balance',
      node: <Amount value={totalBalance} colorNegative className="text-[22px] font-bold tracking-tight" />,
      sub: `${accounts.length} ${accounts.length === 1 ? 'account' : 'accounts'}`,
    },
    {
      label: 'Income',
      node: <Amount value={totalIncome} type="INCOME" className="text-[22px] font-bold tracking-tight" />,
      sub: `${income.length} ${income.length === 1 ? 'record' : 'records'}`,
    },
    {
      label: 'Expenses',
      node: <Amount value={totalExpense} type="EXPENSE" className="text-[22px] font-bold tracking-tight" />,
      sub: `${expense.length} ${expense.length === 1 ? 'record' : 'records'}`,
    },
    {
      label: 'Net this month',
      node: (
        <Amount
          value={net}
          type={net >= 0 ? 'INCOME' : 'EXPENSE'}
          className={cn('text-[22px] font-bold tracking-tight')}
        />
      ),
      sub: 'income − expenses',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {tiles.map((t) => (
        <Card key={t.label} className="p-[18px]">
          <p className="text-xs font-semibold text-muted m-0">{t.label}</p>
          <div className="mt-1">{t.node}</div>
          <p className="text-xs text-muted m-0 mt-0.5">{t.sub}</p>
        </Card>
      ))}
    </div>
  );
}
