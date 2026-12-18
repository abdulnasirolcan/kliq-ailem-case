import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AddChildScreen,
  ChildrenScreen,
  ContractScreen,
  InviteChildScreen,
} from '@/features/children';
import { HomeScreen } from '@/features/home';
import { OnboardingScreen } from '@/features/onboarding';
import { CancelCardScreen, PermissionsScreen } from '@/features/permissions';
import {
  ReceiptScreen,
  TransactionDetailScreen,
  TransactionsScreen,
} from '@/features/transactions';
import {
  PayBillScreen,
  RequestMoneyScreen,
  ScanQrScreen,
  SendAllowanceScreen,
  TopUpScreen,
  TransferScreen,
  WalletTransactionScreen,
} from '@/features/wallet';
import type { RootStackParamList } from '@/shared/navigation/types';
import { onNotificationOpened } from '@/shared/permissions';
import { darkColors, lightColors, useIsDarkMode } from '@/shared/theme';

import { useReloadOnMockDataChange } from '../useReloadOnMockDataChange';

const Stack = createNativeStackNavigator<RootStackParamList>();

const lightTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: lightColors.background },
};

const darkTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: darkColors.background,
    card: darkColors.surface,
    text: darkColors.text,
  },
};

const navigationRef = createNavigationContainerRef<RootStackParamList>();

type NotificationTarget = RootStackParamList['Transactions'];

let pendingTarget: NotificationTarget | null = null;

const openPendingTarget = () => {
  if (!pendingTarget || !navigationRef.isReady()) return;
  navigationRef.navigate('Transactions', pendingTarget);
  pendingTarget = null;
};

const openFromNotification = ({ childId, childName }: Record<string, unknown>) => {
  if (typeof childId !== 'string' || typeof childName !== 'string') return;
  pendingTarget = { childId, childName };
  openPendingTarget();
};

export function RootNavigator() {
  const isDarkMode = useIsDarkMode();
  useEffect(() => onNotificationOpened(openFromNotification), []);
  useReloadOnMockDataChange();

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={isDarkMode ? darkTheme : lightTheme}
      onReady={openPendingTarget}
    >
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Children" component={ChildrenScreen} />
        <Stack.Screen name="AddChild" component={AddChildScreen} />
        <Stack.Screen name="InviteChild" component={InviteChildScreen} />
        <Stack.Screen name="Contract" component={ContractScreen} />
        <Stack.Screen name="Transactions" component={TransactionsScreen} />
        <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
        <Stack.Screen name="Receipt" component={ReceiptScreen} />
        <Stack.Screen name="Permissions" component={PermissionsScreen} />
        <Stack.Screen name="CancelCard" component={CancelCardScreen} />
        <Stack.Screen name="SendAllowance" component={SendAllowanceScreen} />
        <Stack.Screen name="TopUp" component={TopUpScreen} />
        <Stack.Screen name="Transfer" component={TransferScreen} />
        <Stack.Screen name="ScanQr" component={ScanQrScreen} />
        <Stack.Screen name="RequestMoney" component={RequestMoneyScreen} />
        <Stack.Screen name="PayBill" component={PayBillScreen} />
        <Stack.Screen name="WalletTransaction" component={WalletTransactionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
