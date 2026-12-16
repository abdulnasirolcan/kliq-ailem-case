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
  Transactions: ChildParams;
  TransactionDetail: ChildParams & { transactionId: string };
  Receipt: ChildParams & { transactionId: string };
  Permissions: ChildParams & { tabId?: string };
  CancelCard: ChildParams & { kind: 'PHYSICAL' | 'VIRTUAL' };
  TopUp: undefined;
  RequestMoney: undefined;
  PayBill: undefined;
  SendAllowance: { childId: string; amount?: number } | undefined;
};
