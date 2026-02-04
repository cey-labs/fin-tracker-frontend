import { PaymentStatus, RecordType } from '../../types/enums';

const recordTypeStyles: Record<RecordType, string> = {
  EXPENSE: 'bg-red-100 text-red-700',
  INCOME: 'bg-green-100 text-green-700',
  TRANSFER: 'bg-blue-100 text-blue-700',
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  CLEARED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  FAILED: 'bg-red-100 text-red-700',
};

interface StatusBadgeProps {
  type: 'recordType' | 'paymentStatus';
  value: RecordType | PaymentStatus;
}

export function StatusBadge({ type, value }: StatusBadgeProps) {
  const styles =
    type === 'recordType'
      ? recordTypeStyles[value as RecordType]
      : paymentStatusStyles[value as PaymentStatus];

  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${styles}`}>
      {value.charAt(0) + value.slice(1).toLowerCase().replace('_', ' ')}
    </span>
  );
}
