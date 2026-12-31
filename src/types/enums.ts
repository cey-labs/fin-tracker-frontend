export const AccountType = {
  GENERAL: 'GENERAL',
  CREDIT_ACCOUNT: 'CREDIT_ACCOUNT',
  OVERDRAFT_ACCOUNT: 'OVERDRAFT_ACCOUNT',
} as const;
export type AccountType = (typeof AccountType)[keyof typeof AccountType];

export const CategoryType = {
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
} as const;
export type CategoryType = (typeof CategoryType)[keyof typeof CategoryType];

export const RecordType = {
  EXPENSE: 'EXPENSE',
  INCOME: 'INCOME',
  TRANSFER: 'TRANSFER',
} as const;
export type RecordType = (typeof RecordType)[keyof typeof RecordType];

export const PaymentType = {
  CASH: 'CASH',
  CARD: 'CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  WALLET: 'WALLET',
  MOBILE_PAYMENT: 'MOBILE_PAYMENT',
  ONLINE: 'ONLINE',
  UPI: 'UPI',
  CHEQUE: 'CHEQUE',
  WIRE_TRANSFER: 'WIRE_TRANSFER',
  OTHER: 'OTHER',
} as const;
export type PaymentType = (typeof PaymentType)[keyof typeof PaymentType];

export const paymentTypeLabels: Record<PaymentType, string> = {
  CASH: 'Cash',
  CARD: 'Card',
  BANK_TRANSFER: 'Bank transfer',
  WALLET: 'Digital wallet',
  MOBILE_PAYMENT: 'Mobile payment',
  ONLINE: 'Online payment',
  UPI: 'UPI',
  CHEQUE: 'Cheque',
  WIRE_TRANSFER: 'Wire transfer',
  OTHER: 'Other',
};

export const PaymentStatus = {
  CLEARED: 'CLEARED',
  PENDING: 'PENDING',
  FAILED: 'FAILED',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const CreditBalanceType = {
  AVAILABLE_CREDIT: 'AVAILABLE_CREDIT',
  CREDIT_BALANCE: 'CREDIT_BALANCE',
} as const;
export type CreditBalanceType = (typeof CreditBalanceType)[keyof typeof CreditBalanceType];

export const OverdraftBalanceType = {
  AVAILABLE_BALANCE: 'AVAILABLE_BALANCE',
  ACTUAL_BALANCE: 'ACTUAL_BALANCE',
} as const;
export type OverdraftBalanceType = (typeof OverdraftBalanceType)[keyof typeof OverdraftBalanceType];
