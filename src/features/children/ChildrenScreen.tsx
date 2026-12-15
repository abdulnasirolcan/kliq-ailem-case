import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, ErrorState, Screen, Skeleton } from '@/components/ui';
import { useChildren } from '@/hooks/queries';
import type { RootStackParamList } from '@/navigation/types';
import { spacing } from '@/theme';

import { ChildCard } from './ChildCard';

export function ChildrenScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Children'>) {
  const { data, isPending, isError, refetch } = useChildren();
  const openChild = useCallback(
    (childId: string) => navigation.navigate('Transactions', { childId }),
    [navigation],
  );

  return (
    <Screen
      title="Kliq Ailem"
      footer={
        <Button
          title="Kliq Aileme Ekle"
          disabled={!data}
          onPress={() => navigation.navigate('AddChild')}
        />
      }
    >
      <View style={styles.list}>
        <AppText variant="bodySBold">Kliq Ailem</AppText>
        {isPending && (
          <>
            <Skeleton height={56} />
            <Skeleton height={56} />
          </>
        )}
        {isError && <ErrorState onRetry={refetch} />}
        {data?.registeredChildren.map((child) => (
          <ChildCard key={child.id} child={child} onPress={openChild} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.l } });
