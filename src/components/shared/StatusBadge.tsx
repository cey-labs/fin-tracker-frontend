import { Badge } from "@/components/ui/badge"
import { PaymentStatus, RecordType } from '@/types/enums';

const recordTypeVariants = {
  EXPENSE: "destructive",
  INCOME: "success",
  TRANSFER: "info",
} as const;

const paymentStatusVariants = {
  CLEARED: "success",
  PENDING: "warning",
  FAILED: "destructive",
} as const;

interface StatusBadgeProps {
  type: 'recordType' | 'paymentStatus';
  value: RecordType | PaymentStatus;
}

export function StatusBadge({ type, value }: StatusBadgeProps) {
  const variant = type === 'recordType'
    ? recordTypeVariants[value as RecordType]
    : paymentStatusVariants[value as PaymentStatus];

  const label = value.charAt(0) + value.slice(1).toLowerCase().replace('_', ' ');

  return <Badge variant={variant as any}>{label}</Badge>;
}
