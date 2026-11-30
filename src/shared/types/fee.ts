import type {ID} from './common';

export type FeeStatus = 'paid' | 'pending' | 'partial' | 'overdue';

export interface FeeCategory {
  id: ID;
  name: string;
  amount: number;
  recurring: boolean;
}

export interface FeeStructure {
  id: ID;
  classId: ID;
  className: string;
  categories: FeeCategory[];
  totalAmount: number;
  academicYear: string;
}

export interface FeeInvoice {
  id: ID;
  studentId: ID;
  studentName: string;
  className: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: FeeStatus;
  dueDate: string;
  categories: FeeCategory[];
}

export interface FeePayment {
  id: ID;
  invoiceId: ID;
  studentId: ID;
  amount: number;
  method: 'cash' | 'card' | 'upi' | 'netbanking' | 'cheque';
  paidAt: string;
  receiptNo: string;
  transactionId?: string;
}

export interface FeeCollectionSummary {
  totalExpected: number;
  totalCollected: number;
  totalPending: number;
  collectionRate: number;
  monthly: {month: string; collected: number; expected: number}[];
}

// --- Parent fee details (real backend) ---

export type ParentFeeStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'WAIVED' | 'CANCELLED';
export type ParentFeeDisplayStatus = ParentFeeStatus | 'OVERDUE';
export type ParentPaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'CARD' | 'ONLINE';
export type ParentPaymentStatus = 'SUCCESS' | 'VOID';

export interface ParentFeeTotals {
  payableAmount: number;
  paidAmount: number;
  balanceAmount: number;
  overdueAmount: number;
}

export interface ParentFeeItem {
  id: ID;
  student?: {id: ID; name: string; admissionNo: string; rollNo: number; class: {id: ID; name: string}; section: {id: ID; name: string}};
  feeStructureId: ID | null;
  title: string;
  category: string;
  sessionYear: number;
  session: string;
  amount: number;
  discount: number;
  fine: number;
  payableAmount: number;
  paidAmount: number;
  balanceAmount: number;
  dueDate: string;
  status: ParentFeeStatus;
  isOverdue: boolean;
  displayStatus: ParentFeeDisplayStatus;
  statusReason: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ParentPaymentItem {
  id: ID;
  receiptNo: string;
  amount: number;
  mode: ParentPaymentMode;
  referenceNo: string | null;
  paidAt: string;
  note: string | null;
  status: ParentPaymentStatus;
  voidReason: string | null;
  voidedAt: string | null;
  collectedBy: {id: ID; name: string};
  student?: {id: ID; name: string; admissionNo: string};
  fee: {id: ID; title: string; category: string; sessionYear: number; session: string};
  createdAt: string;
}

export interface ParentFeeData {
  student: {
    id: ID;
    name: string;
    admissionNo: string;
    rollNo: number;
    class: {id: ID; name: string};
    section: {id: ID; name: string};
  };
  totals: ParentFeeTotals;
  fees: ParentFeeItem[];
  payments: ParentPaymentItem[];
}
