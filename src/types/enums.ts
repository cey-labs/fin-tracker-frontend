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
  CREDIT_CARD: 'CREDIT_CARD',
  DEBIT_CARD: 'DEBIT_CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  DIGITAL_WALLET: 'DIGITAL_WALLET',
  OTHER: 'OTHER',
} as const;
export type PaymentType = (typeof PaymentType)[keyof typeof PaymentType];

export const PaymentStatus = {
  CLEARED: 'CLEARED',
  PENDING: 'PENDING',
  FAILED: 'FAILED',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const CreditBalanceType = {
  AVAILABLE_CREDIT: 'AVAILABLE_CREDIT',
  CURRENT_BALANCE: 'CURRENT_BALANCE',
} as const;
export type CreditBalanceType = (typeof CreditBalanceType)[keyof typeof CreditBalanceType];

export const OverdraftBalanceType = {
  AVAILABLE_OVERDRAFT: 'AVAILABLE_OVERDRAFT',
  CURRENT_BALANCE: 'CURRENT_BALANCE',
} as const;
export type OverdraftBalanceType = (typeof OverdraftBalanceType)[keyof typeof OverdraftBalanceType];
