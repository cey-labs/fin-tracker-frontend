import { PaymentStatus, PaymentType, RecordType } from './enums';
import { LabelResponse } from './label';

export interface FinancialRecordCreateRequest {
  userId?: number;
  accountId: number;
  amount: number;
  currency: string;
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
  currency: string;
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
}
