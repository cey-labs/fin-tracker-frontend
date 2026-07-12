import { useUiStore } from '../../stores/uiStore';
import { RecordType } from '../../types/enums';
import { cn } from '../../lib/cn';

interface AmountProps {
  value: number;
  currency?: string;
  /** Colors and signs the amount by record type; TRANSFER and undefined stay ink. */
  type?: RecordType;
  /** Color negative values as expense even without a type (e.g. account balances). */
  colorNegative?: boolean;
  className?: string;
}

export function Amount({ value, currency, type, colorNegative, className }: AmountProps) {
  const privacy = useUiStore((s) => s.privacyMode);
  const prefix = currency ? `${currency} ` : '';

  if (privacy) {
    return <span className={cn('tabular-nums', className)}>{prefix}••••••</span>;
  }

  const sign = type === 'INCOME' ? '+' : type === 'EXPENSE' ? '−' : value < 0 ? '−' : '';
  const colorClass =
    type === 'INCOME'
      ? 'text-income'
      : type === 'EXPENSE' || (colorNegative && value < 0)
        ? 'text-expense'
        : undefined;

  return (
    <span className={cn('tabular-nums', colorClass, className)}>
      {sign}
      {prefix}
      {Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  );
}
