export type RootStackParamList = {
  Home: undefined;
  Onboarding: undefined;
  Children: undefined;
  AddChild: undefined;
  Transactions: { childId: string };
  TransactionDetail: { childId: string; transactionId: string };
  Permissions: { childId: string };
};
