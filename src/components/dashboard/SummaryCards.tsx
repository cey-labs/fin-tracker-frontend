import { TypeTotal } from '../../types/record';
import { RecordType } from '../../types/enums';
import { AccountResponse } from '../../types/account';
import { Card } from '../ui/Card';
import { Amount } from '../ui/Amount';
import { cn } from '../../lib/cn';

interface SummaryCardsProps {
  totals: TypeTotal[];
  /** The accounts that count in statistics. */
  accounts: AccountResponse[];
  /** Every total gets a line for each of these. */
  currencies: string[];
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;

export function SummaryCards({ totals, accounts, currencies }: SummaryCardsProps) {
  const several = currencies.length > 1;
  const totalOf = (type: RecordType, currency: string) =>
    totals.find((t) => t.recordType === type && t.currency === currency)?.total ?? 0;
  const recordCount = (type: RecordType) =>
    count(sum(totals.filter((t) => t.recordType === type).map((t) => t.recordCount)), 'record');

  const tiles: { label: string; sub: string; value: (currency: string) => number; type?: (value: number) => RecordType }[] = [
    {
      label: 'Total balance',
      sub: count(accounts.length, 'account'),
      value: (currency) => sum(accounts.filter((a) => a.currency === currency).map((a) => a.balance)),
    },
    {
      label: 'Income',
      sub: recordCount('INCOME'),
      value: (currency) => totalOf('INCOME', currency),
      type: () => 'INCOME',
    },
    {
      label: 'Expenses',
      sub: recordCount('EXPENSE'),
      value: (currency) => totalOf('EXPENSE', currency),
      type: () => 'EXPENSE',
    },
    {
      label: 'Net this month',
      sub: 'income − expenses',
      value: (currency) => totalOf('INCOME', currency) - totalOf('EXPENSE', currency),
      type: (net) => (net >= 0 ? 'INCOME' : 'EXPENSE'),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {tiles.map(({ label, sub, value, type }) => (
        <Card key={label} className="p-[18px]">
          <p className="text-xs font-semibold text-muted m-0">{label}</p>
          <div className="mt-1">
            {/* Without accounts or records there is no currency yet, so show a plain zero */}
            {(currencies.length > 0 ? currencies : ['']).map((currency) => (
              <Amount
                key={currency}
                value={value(currency)}
                currency={several ? currency : undefined}
                type={type?.(value(currency))}
                colorNegative
                className={cn('block font-bold tracking-tight', several ? 'text-base' : 'text-[22px]')}
              />
            ))}
          </div>
          <p className="text-xs text-muted m-0 mt-0.5">{sub}</p>
        </Card>
      ))}
    </div>
  );
}
