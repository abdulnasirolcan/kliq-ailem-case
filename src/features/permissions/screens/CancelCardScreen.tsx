import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  RadioRow,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';

import { useCancelCard, usePermissions } from '../api/permissionsApi';
import type { CardCancelReason, PermissionCardSummary } from '../model/types';

const reasons: { key: CardCancelReason; title: string; description: string }[] = [
  { key: 'LOST', title: 'Kartı kaybettim', description: 'Kartın nerede olduğu bilinmiyor.' },
  {
    key: 'STOLEN',
    title: 'Kart çalındı',
    description: 'Tanımadığınız harcamalar için ayrıca itiraz kaydı oluşturun.',
  },
  { key: 'UNUSED', title: 'Artık kullanılmıyor', description: 'Kart kalıcı olarak kapatılır.' },
];

export function CancelCardScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'CancelCard'>) {
  const { childId, childName } = route.params;
  const { data, error, isFetching, refetch } = usePermissions(childId);
  const cancelCard = useCancelCard(childId);
  const [card, setCard] = useState<PermissionCardSummary | null>(null);
  const [reason, setReason] = useState<CardCancelReason | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  usePreventRemove(cancelCard.isPending, () => {});

  const isFinished = isCancelled && !cancelCard.isPending;
  useEffect(() => {
    if (isFinished) navigation.goBack();
  }, [isFinished, navigation]);

  const cards = data?.tabs.flatMap(({ cardSummary }) => (cardSummary ? [cardSummary] : []));

  const submit = () => {
    if (!card || !reason) return;
    cancelCard.mutate(
      { cardId: card.cardId, reason },
      {
        onSuccess: () => {
          setIsCancelled(true);
          setIsConfirmOpen(false);
          showToast({ type: 'SUCCESS', title: 'Kart iptal edildi', message: card.cardName });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: 'Kart iptal edilemedi',
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title="Kart Kayıp / Çalıntı / İptal"
      subtitle={childName}
      footer={
        cards?.length !== 0 && (
          <Button
            testID="cancel-card"
            title="Kartı İptal Et"
            disabled={!card || !reason}
            onPress={() => setIsConfirmOpen(true)}
          />
        )
      }
    >
      {cards ? (
        cards.length === 0 ? (
          <EmptyState
            illustration={NotFound}
            title="Kart Bulunamadı"
            description="Çocuğunuz adına açılmış bir kart henüz yok."
          />
        ) : (
          <View style={styles.content}>
            <View accessibilityRole="radiogroup" style={styles.section}>
              <AppText variant="bodySBold">İptal edilecek kart</AppText>
              {cards.map((item) => (
                <RadioRow
                  key={item.cardId}
                  testID={`card-${item.cardId}`}
                  title={item.cardName}
                  description={
                    item.isCancelled ? `${item.maskedNumber} · İptal edildi` : item.maskedNumber
                  }
                  selected={item.cardId === card?.cardId}
                  disabled={item.isCancelled}
                  onPress={() => setCard(item)}
                />
              ))}
            </View>
            <View accessibilityRole="radiogroup" style={styles.section}>
              <AppText variant="bodySBold">İptal nedeni</AppText>
              {reasons.map(({ key, title, description }) => (
                <RadioRow
                  key={key}
                  testID={`reason-${key}`}
                  title={title}
                  description={description}
                  selected={key === reason}
                  onPress={() => setReason(key)}
                />
              ))}
            </View>
            <AppText variant="bodyXSRegular" color="textMuted">
              Kartı bulma ihtimaliniz varsa iptal yerine izinler ekranından geçici olarak
              dondurabilirsiniz.
            </AppText>
          </View>
        )
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.section}>
          <Skeleton height={56} />
          <Skeleton height={56} />
        </View>
      )}
      {isConfirmOpen && card && (
        <Dialog
          illustration={Warning}
          title="Kart kalıcı olarak iptal edilecek"
          message={`${card.cardName} (${card.maskedNumber}) bir daha kullanılamaz. Bu işlem geri alınamaz.`}
          loading={cancelCard.isPending}
          primary={{ label: 'İptal Et', onPress: submit }}
          secondary={{ label: 'Vazgeç', onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.m },
});
