import { PaymentStatus, RecordType } from '../../types/enums';
import { Badge, BadgeTone } from '../ui/Badge';

const recordTypeTones: Record<RecordType, BadgeTone> = {
  EXPENSE: 'expense',
  INCOME: 'income',
  TRANSFER: 'transfer',
};

const paymentStatusTones: Record<PaymentStatus, BadgeTone> = {
  CLEARED: 'income',
  PENDING: 'warn',
  FAILED: 'danger',
};

interface StatusBadgeProps {
  type: 'recordType' | 'paymentStatus';
  value: RecordType | PaymentStatus;
}

export function StatusBadge({ type, value }: StatusBadgeProps) {
  const tone =
    type === 'recordType'
      ? recordTypeTones[value as RecordType]
      : paymentStatusTones[value as PaymentStatus];

  return <Badge tone={tone}>{value.charAt(0) + value.slice(1).toLowerCase().replace('_', ' ')}</Badge>;
}
