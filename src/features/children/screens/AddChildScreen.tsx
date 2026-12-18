import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { AppText, Button, ErrorState, Screen, Skeleton } from '@/shared/ui';

import { useChildren } from '../api/childrenApi';
import { getAddRestriction } from '../model/getAddRestriction';
import type { AvailableChild } from '../model/types';
import { SelectableChildCard } from '../ui/SelectableChildCard';
import { t } from '@/shared/i18n';

export function AddChildScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'AddChild'>) {
  const { data, error, isFetching, refetch } = useChildren();
  const [selected, setSelected] = useState<AvailableChild | null>(null);
  const restriction = data ? getAddRestriction(data) : null;

  return (
    <Screen
      title={t('Aile Üyesi Ekle')}
      footer={
        <Button
          testID="continue-child"
          title={t('Devam Et')}
          disabled={selected === null || restriction !== null}
          onPress={() => {
            if (selected) navigation.navigate('InviteChild', { childId: selected.id });
          }}
        />
      }
    >
      <View accessibilityRole="radiogroup" style={styles.list}>
        <AppText variant="bodySBold">{t('Eklemek istediğin çocuğu seç')}</AppText>
        {data ? (
          <>
            {restriction && (
              <AppText variant="bodySMedium" color="textMuted">
                {restriction}
              </AppText>
            )}
            {data.availableToAddChildren.map((child) => (
              <SelectableChildCard
                key={child.id}
                child={child}
                selected={child.id === selected?.id}
                disabled={restriction !== null}
                onSelect={setSelected}
              />
            ))}
          </>
        ) : error ? (
          <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
        ) : (
          <>
            <Skeleton height={56} />
            <Skeleton height={56} />
            <Skeleton height={56} />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.l } });
