import { PaymentType, RecordType } from './enums';
import { LabelResponse } from './label';

export interface TemplateCreateRequest {
  name: string;
  recordType: RecordType;
  amount?: number;
  accountId?: number;
  categoryId?: number;
  labelIds?: number[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType;
  toAccountId?: number;
}

export interface TemplateUpdateRequest {
  name: string;
  recordType: RecordType;
  amount?: number;
  accountId?: number;
  categoryId?: number;
  labelIds?: number[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType;
  toAccountId?: number;
}

export interface TemplateResponse {
  id: number;
  name: string;
  recordType: RecordType;
  amount?: number;
  accountId?: number;
  accountName?: string;
  categoryId?: number;
  categoryName?: string;
  labels: LabelResponse[];
  note?: string;
  payer?: string;
  paymentType?: PaymentType;
  toAccountId?: number;
  toAccountName?: string;
}

export interface TemplateUseRequest {
  amount?: number;
  recordDate: string;
  accountId?: number;
  toAccountId?: number;
}
