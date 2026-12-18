import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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
  SendAllowanceScreen,
  TopUpScreen,
  ScanQrScreen,
  TransferScreen,
  WalletTransactionScreen,
} from '@/features/wallet';
import { createQueryClient } from '@/shared/api';
import type { RootStackParamList } from '@/shared/navigation/types';
import { SettingsSheet } from '@/shared/settings';
import { ToastHost } from '@/shared/ui';

const Stack = createNativeStackNavigator<RootStackParamList>();

const metrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

type Route = {
  [Name in keyof RootStackParamList]: { name: Name; params?: RootStackParamList[Name] };
}[keyof RootStackParamList];

export async function renderWithNavigation(routes: Route[]) {
  const navigation = createNavigationContainerRef<RootStackParamList>();
  const queryClient = createQueryClient();
  const { queries } = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({
    queries: { ...queries, gcTime: Infinity },
    mutations: { gcTime: Infinity },
  });
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer ref={navigation} initialState={{ index: routes.length - 1, routes }}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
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
        <ToastHost />
        <SettingsSheet />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return {
    navigation,
    routeNames: () => navigation.getRootState()?.routes.map(({ name }) => name),
  };
}
