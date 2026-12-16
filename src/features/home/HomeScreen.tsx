import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useOnboardingStore } from '@/features/onboarding';
import type { RootStackParamList } from '@/shared/navigation/types';
import { colors } from '@/shared/theme';
import { showToast } from '@/shared/ui';

import { BottomBar, type HomeTab } from './BottomBar';
import { OperationsTab } from './OperationsTab';
import { WalletTab } from './WalletTab';

const showOutOfScope = (title: string) =>
  showToast({ type: 'INFO', title, message: 'Bu özellik yakında kullanıma açılacak.' });

export function HomeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const isFocused = useIsFocused();
  const hasSeenOnboarding = useOnboardingStore((state) => state.hasSeen);
  const [tab, setTab] = useState<HomeTab>('wallet');
  const Content = tab === 'wallet' ? WalletTab : OperationsTab;

  return (
    <View style={styles.container}>
      {isFocused && <StatusBar style="light" />}
      <Content
        onOpenFamily={() => navigation.navigate(hasSeenOnboarding ? 'Children' : 'Onboarding')}
        onSendAllowance={() => navigation.navigate('SendAllowance')}
        onOutOfScope={showOutOfScope}
      />
      <BottomBar selected={tab} onSelect={setTab} onOutOfScope={showOutOfScope} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
