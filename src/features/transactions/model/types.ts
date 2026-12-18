export type TransactionType = 'EXPENSE' | 'INCOME';
export type TransactionStatus = 'COMPLETED' | 'PENDING_APPROVAL' | 'REJECTED';
export type TransactionFilterKey = 'ALL' | TransactionType | 'PENDING_APPROVAL';

export interface Transaction {
  id: string;
  title: string;
  category: string;
  categoryIcon: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  formattedAmount: string;
  currency: string;
  date: string;
  formattedDate: string;
  channel: string;
  requiresParentAction: boolean;
  approvalNote?: string;
  recipientChildId?: string;
  counterpartyIban?: string;
  description?: string;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  pendingApprovalCount: number;
  pendingApprovalTotal: number;
  periodLabel: string;
  currency?: string;
}

export interface TransactionFilterTab {
  key: TransactionFilterKey;
  label: string;
}

export interface TransactionEmptyState {
  illustrationKey: string;
  title: string;
  description: string;
  ctaText: string;
}

export interface ChildTransactions {
  childId: string;
  summary: TransactionSummary;
  filterTabs: TransactionFilterTab[];
  items: Transaction[];
  emptyState?: TransactionEmptyState;
}

export interface TransactionsData {
  transactionsByChild: Record<string, ChildTransactions>;
}

export interface ReceiptParty {
  name: string;
  iban: string | null;
}

export interface ReceiptHolder extends ReceiptParty {
  branchName?: string;
  accountNumber?: string;
  customerNo?: string;
  maskedIdentityNumber?: string;
}

export interface Receipt {
  receiptNo: string;
  holder: ReceiptHolder;
  amount: number;
  currency: string;
  transactionId: string;
  sender: ReceiptParty;
  receiver: ReceiptParty;
  type: TransactionType;
  category: string;
  formattedDate: string;
  channel: string;
  formattedAmount: string;
  formattedFee: string;
  formattedTotal: string;
}

export type ApprovalDecision = 'APPROVE' | 'REJECT';
