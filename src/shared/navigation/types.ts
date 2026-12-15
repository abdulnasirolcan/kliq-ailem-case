interface ChildParams {
  childId: string;
  childName: string;
}

export type RootStackParamList = {
  Home: undefined;
  Onboarding: undefined;
  Children: undefined;
  AddChild: undefined;
  Transactions: ChildParams;
  TransactionDetail: ChildParams & { transactionId: string };
  Permissions: ChildParams;
};
