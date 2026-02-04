import { AccountType, CreditBalanceType, OverdraftBalanceType } from './enums';

export interface AccountCreateRequest {
  name: string;
  accountType: AccountType;
  initialAmount?: number;
  color: string;
  currency: string;
  excludeFromStatistics?: boolean;
  creditCardLimit?: number;
  creditDueDayOfMonth?: number;
  creditBalanceType?: CreditBalanceType;
  overdraftLimit?: number;
  overdraftDueDayOfMonth?: number;
  overdraftBalanceType?: OverdraftBalanceType;
}

export interface AccountUpdateRequest {
  name: string;
  accountType: AccountType;
  color: string;
  currency: string;
  excludeFromStatistics?: boolean;
  creditCardLimit?: number;
  creditDueDayOfMonth?: number;
  creditBalanceType?: CreditBalanceType;
  overdraftLimit?: number;
  overdraftDueDayOfMonth?: number;
  overdraftBalanceType?: OverdraftBalanceType;
}

export interface AccountResponse {
  id: number;
  name: string;
  accountType: AccountType;
  balance: number;
  color: string;
  currency: string;
  excludeFromStatistics: boolean;
  creditCardLimit?: number;
  creditDueDayOfMonth?: number;
  creditBalanceType?: CreditBalanceType;
  overdraftLimit?: number;
  overdraftDueDayOfMonth?: number;
  overdraftBalanceType?: OverdraftBalanceType;
}
