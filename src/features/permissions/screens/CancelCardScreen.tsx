import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { useLeaveWhenDone } from '@/shared/navigation/useLeaveWhenDone';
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
import { runWithIdentity } from '@/shared/security';

import { useCancelCard, usePermissions } from '../api/permissionsApi';
import { type CardCancelReason, VIRTUAL_CARD_TAB_ID } from '../model/types';
import { CardSummary } from '../ui/CardSummary';
import { t } from '@/shared/i18n';

type CardKind = RootStackParamList['CancelCard']['kind'];

interface CancelReason {
  key: CardCancelReason;
  title: string;
  description: string;
}

const getTitles = (): Record<CardKind, string> => ({
  PHYSICAL: t('Kart Kayıp / Çalıntı / İptal'),
  VIRTUAL: t('Sanal Kart İptal'),
});

const getHints = (): Record<CardKind, string> => ({
  PHYSICAL: t(
    'Kartı bulma ihtimaliniz varsa iptal yerine izinler ekranından geçici olarak dondurabilirsiniz.',
  ),
  VIRTUAL: t('Kartı yeniden kullanacaksanız iptal yerine izinler ekranından dondurabilirsiniz.'),
});

const getUnused = (): CancelReason => ({
  key: 'UNUSED',
  title: t('Artık kullanılmıyor'),
  description: t('Kart kalıcı olarak kapatılır.'),
});

const getReasonsByKind = (): Record<CardKind, CancelReason[]> => ({
  PHYSICAL: [
    {
      key: 'LOST',
      title: t('Kartı kaybettim'),
      description: t('Kartın nerede olduğu bilinmiyor.'),
    },
    {
      key: 'STOLEN',
      title: t('Kart çalındı'),
      description: t('Tanımadığınız harcamalar için ayrıca itiraz kaydı oluşturun.'),
    },
    getUnused(),
  ],
  VIRTUAL: [
    {
      key: 'STOLEN',
      title: t('Kart bilgileri çalındı'),
      description: t('Tanımadığınız harcamalar için ayrıca itiraz kaydı oluşturun.'),
    },
    getUnused(),
  ],
});

export function CancelCardScreen({
  route,
}: NativeStackScreenProps<RootStackParamList, 'CancelCard'>) {
  const { childId, kind } = route.params;
  const { data, error, isFetching, refetch } = usePermissions(childId);
  const cancelCard = useCancelCard(childId);
  const [reason, setReason] = useState<CardCancelReason | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const leave = useLeaveWhenDone(cancelCard.isPending);

  const tab = data?.tabs.find(
    ({ tabId, cardSummary }) =>
      cardSummary && (tabId === VIRTUAL_CARD_TAB_ID) === (kind === 'VIRTUAL'),
  );
  const card = tab?.cardSummary;

  const submit = () => {
    if (!card || !reason) return;
    cancelCard.mutate(
      { cardId: card.cardId, reason },
      {
        onSuccess: () => {
          leave();
          setIsConfirmOpen(false);
          showToast({ type: 'SUCCESS', title: t('Kart iptal edildi'), message: card.cardName });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: t('Kart iptal edilemedi'),
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title={getTitles()[kind]}
      footer={
        (!data || (card && !card.isCancelled)) && (
          <Button
            testID="cancel-card"
            title={t('Kartı İptal Et')}
            disabled={!card || !reason}
            onPress={() => setIsConfirmOpen(true)}
          />
        )
      }
    >
      {data ? (
        !tab || !card ? (
          <EmptyState
            illustration={NotFound}
            title={t('Kart Bulunamadı')}
            description={t('Çocuğunuz adına açılmış bir kart henüz yok.')}
          />
        ) : (
          <View style={styles.content}>
            <CardSummary
              card={card}
              isActive={tab.masterToggle.isEnabled}
              isVirtual={tab.tabId === VIRTUAL_CARD_TAB_ID}
            />
            {card.isCancelled ? (
              <AppText variant="bodySRegular" color="textMuted">
                {t('Bu kart daha önce iptal edildi.')}
              </AppText>
            ) : (
              <>
                <View accessibilityRole="radiogroup" style={styles.section}>
                  <AppText variant="bodySBold">{t('İptal nedeni')}</AppText>
                  {getReasonsByKind()[kind].map(({ key, title, description }) => (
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
                  {getHints()[kind]}
                </AppText>
              </>
            )}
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
          title={t('Kart kalıcı olarak iptal edilecek')}
          message={t('{{card}} ({{number}}) bir daha kullanılamaz. Bu işlem geri alınamaz.', {
            card: card.cardName,
            number: card.maskedNumber,
          })}
          loading={cancelCard.isPending}
          primary={{
            label: t('İptal Et'),
            onPress: () =>
              void runWithIdentity(t('Kartı iptal etmek için kimliğinizi doğrulayın'), submit),
          }}
          secondary={{ label: t('Vazgeç'), onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.m },
});
