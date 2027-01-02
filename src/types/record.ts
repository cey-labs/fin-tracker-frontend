import { PaymentStatus, PaymentType, RecordType } from './enums';
import { LabelResponse } from './label';

export interface FinancialRecordCreateRequest {
  userId?: number;
  accountId: number;
  amount: number;
  recordType: RecordType;
  categoryId?: number;
  labelIds?: number[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType;
  paymentStatus?: PaymentStatus;
  recordDate: string;
  recordTime?: string;
  toAccountId?: number;
  createdFromTemplate?: boolean;
  templateId?: number;
  canCreateTemplate?: boolean;
}

export interface FinancialRecordUpdateRequest {
  accountId: number;
  amount: number;
  recordType: RecordType;
  categoryId?: number;
  labelIds?: number[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType | null;
  paymentStatus?: PaymentStatus;
  recordDate: string;
  recordTime?: string;
  toAccountId?: number;
}

export interface FinancialRecordResponse {
  id: number;
  userId: number;
  accountId: number;
  accountName: string;
  amount: number;
  currency: string;
  recordType: RecordType;
  categoryId?: number;
  categoryName?: string;
  labels: LabelResponse[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType;
  paymentStatus: PaymentStatus;
  recordDate: string;
  recordTime?: string;
  createdDate: string;
  updatedDate?: string;
  toAccountId?: number;
  toAccountName?: string;
  createdFromTemplate: boolean;
  templateId?: number;
  templateName?: string;
  canCreateTemplate: boolean;
}

export interface RecordFilters {
  accountId?: number;
  categoryId?: number;
  recordType?: RecordType;
  startDate?: string;
  endDate?: string;
  /** Text in the note or payer. */
  search?: string;
}

export interface TypeTotal {
  currency: string;
  recordType: 'EXPENSE' | 'INCOME';
  total: number;
  recordCount: number;
}

export interface CategoryTotal {
  currency: string;
  categoryId: number;
  categoryName: string;
  color: string;
  recordType: 'EXPENSE' | 'INCOME';
  total: number;
}

export interface DailyTotal {
  currency: string;
  date: string;
  total: number;
}

/** Totals for a date range, each for one currency. Leaves out transfers and accounts excluded from statistics. */
export interface RecordSummaryResponse {
  /** A type or currency without records is left out. */
  totals: TypeTotal[];
  /** Largest first. Records without a category are left out. */
  categories: CategoryTotal[];
  /** Only the days that have expenses. */
  dailyExpenses: DailyTotal[];
}
