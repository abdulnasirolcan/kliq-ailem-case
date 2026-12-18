import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import type { RegisteredChild } from '@/features/children';
import { useOnboardingStore } from '@/features/onboarding';
import type { RootStackParamList } from '@/shared/navigation/types';
import { createStyles } from '@/shared/theme';
import { showToast } from '@/shared/ui';

import { BottomBar, type HomeTab } from './BottomBar';
import { CardsTab } from './CardsTab';
import type { HomeAction } from './homeActions';
import { OperationsTab } from './OperationsTab';
import { useApprovalReminder } from './useApprovalReminder';
import { WalletTab } from './WalletTab';
import { t } from '@/shared/i18n';

export function HomeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const styles = useStyles();
  const isFocused = useIsFocused();
  const hasSeenOnboarding = useOnboardingStore((state) => state.hasSeen);
  const [tab, setTab] = useState<HomeTab>('wallet');
  const remindApprovals = useApprovalReminder();

  const openAction = ({ key, title }: HomeAction) => {
    switch (key) {
      case 'family':
        return navigation.navigate(hasSeenOnboarding ? 'Children' : 'Onboarding');
      case 'send':
        return navigation.navigate('SendAllowance');
      case 'notifications':
        return void remindApprovals();
      case 'qr':
        return navigation.navigate('ScanQr', { mode: 'open' });
      case 'fast':
        return navigation.navigate('Transfer');
      case 'top-up':
        return navigation.navigate('TopUp');
      case 'request':
        return navigation.navigate('RequestMoney');
      case 'pay':
        return navigation.navigate('PayBill');
      default:
        return showToast({
          type: 'INFO',
          title,
          message: t('Bu özellik yakında kullanıma açılacak.'),
        });
    }
  };

  const openTransaction = useCallback(
    (transactionId: string) => navigation.navigate('WalletTransaction', { transactionId }),
    [navigation],
  );

  const openChildCard = ({ id, fullName }: RegisteredChild) =>
    navigation.navigate('Permissions', {
      childId: id,
      childName: fullName,
      tabId: 'CARD_PERMISSIONS',
    });

  return (
    <View style={styles.container}>
      {isFocused && <StatusBar style="light" />}
      {tab === 'wallet' && (
        <WalletTab onOpenAction={openAction} onOpenTransaction={openTransaction} />
      )}
      {tab === 'cards' && <CardsTab onOpenChildCard={openChildCard} />}
      {tab === 'operations' && <OperationsTab onOpenAction={openAction} />}
      <BottomBar selected={tab} onSelect={setTab} />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
}));
