interface ChildParams {
  childId: string;
  childName: string;
}

export type RootStackParamList = {
  Home: undefined;
  Onboarding: undefined;
  Children: undefined;
  AddChild: undefined;
  InviteChild: { childId: string };
  Contract: undefined;
  Transactions: ChildParams;
  TransactionDetail: ChildParams & { transactionId: string };
  Receipt: Partial<ChildParams> & { transactionId: string };
  WalletTransaction: { transactionId: string };
  Permissions: ChildParams & { tabId?: string };
  CancelCard: ChildParams & { kind: 'PHYSICAL' | 'VIRTUAL' };
  TopUp: undefined;
  Transfer: { scanned?: { iban: string; name?: string } } | undefined;
  ScanQr: { mode: 'pick' | 'open' };
  RequestMoney: undefined;
  PayBill: undefined;
  SendAllowance: { childId: string; amount?: number } | undefined;
};
