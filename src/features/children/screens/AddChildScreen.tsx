import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Success from '@/shared/assets/illustrations/success.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { AppText, Button, Dialog, ErrorState, Screen, showToast, Skeleton } from '@/shared/ui';

import { useAddChild, useChildren } from '../api/childrenApi';
import { getAddRestriction } from '../model/getAddRestriction';
import type { AvailableChild, ResultModalContent } from '../model/types';
import { SelectableChildCard } from '../ui/SelectableChildCard';

export function AddChildScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'AddChild'>) {
  const { data, error, isFetching, refetch } = useChildren();
  const addChild = useAddChild();
  const [selected, setSelected] = useState<AvailableChild | null>(null);
  const [result, setResult] = useState<ResultModalContent | null>(null);

  usePreventRemove(addChild.isPending, () => {});

  const restriction = data ? getAddRestriction(data) : null;

  const submit = (childId: string) =>
    addChild.mutate(childId, {
      onSuccess: setResult,
      onError: (cause) => {
        setResult(null);
        showToast({
          type: 'ERROR',
          title: 'Çocuk eklenemedi',
          message: ApiError.from(cause).message,
        });
      },
    });

  const finish = (openPermissionsOf?: AvailableChild) =>
    navigation.reset({
      index: openPermissionsOf ? 2 : 1,
      routes: [
        { name: 'Home' },
        { name: 'Children' },
        ...(openPermissionsOf
          ? [
              {
                name: 'Permissions' as const,
                params: { childId: openPermissionsOf.id, childName: openPermissionsOf.fullName },
              },
            ]
          : []),
      ],
    });

  const renderResult = (content: ResultModalContent, child: AvailableChild) => {
    const close = () => setResult(null);
    const { errorCode, title, message, primaryButtonText, secondaryButtonText } = content;

    if (content.type === 'SUCCESS') {
      return (
        <Dialog
          illustration={Success}
          title={title}
          message={message}
          primary={{ label: primaryButtonText, onPress: () => finish() }}
          secondary={
            secondaryButtonText
              ? { label: secondaryButtonText, onPress: () => finish(child) }
              : undefined
          }
          onDismiss={() => finish()}
        />
      );
    }
    return (
      <Dialog
        illustration={Warning}
        title={title}
        message={message}
        caption={errorCode && `Hata kodu: ${errorCode}`}
        loading={addChild.isPending}
        primary={{
          label: primaryButtonText,
          onPress: secondaryButtonText ? () => submit(child.id) : close,
        }}
        secondary={secondaryButtonText ? { label: secondaryButtonText, onPress: close } : undefined}
      />
    );
  };

  return (
    <Screen
      title="Aile Üyesi Ekle"
      footer={
        <Button
          testID="submit-child"
          title="Çocuk Ekle"
          disabled={selected === null || restriction !== null}
          loading={addChild.isPending && result === null}
          onPress={() => {
            if (selected) submit(selected.id);
          }}
        />
      }
    >
      <View accessibilityRole="radiogroup" style={styles.list}>
        <AppText variant="bodySBold">Eklemek istediğin çocuğu seç</AppText>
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
                disabled={addChild.isPending || restriction !== null}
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
      {result && selected && renderResult(result, selected)}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.l } });
