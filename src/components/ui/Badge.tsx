import { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone = 'income' | 'expense' | 'transfer' | 'warn' | 'danger' | 'neutral' | 'accent';

const tones: Record<BadgeTone, string> = {
  income: 'bg-income-soft text-income',
  expense: 'bg-expense-soft text-expense',
  transfer: 'bg-transfer-soft text-transfer',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-line-soft text-muted',
  accent: 'bg-accent-soft text-accent',
};

interface BadgeProps {
  tone: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone, className, children }: BadgeProps) {
  return (
    <span className={cn('inline-block text-[11px] font-semibold px-2.5 py-[3px] rounded-full whitespace-nowrap', tones[tone], className)}>
      {children}
    </span>
  );
}
