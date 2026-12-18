import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { useChildren } from '@/features/children';
import { ApiError } from '@/shared/api';
import NoMember from '@/shared/assets/illustrations/no-member.svg';
import { formatCurrency } from '@/shared/lib';
import type { RootStackParamList } from '@/shared/navigation/types';
import { useLeaveWhenDone } from '@/shared/navigation/useLeaveWhenDone';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useSendAllowance, useWallet } from '../api/walletApi';
import { validateAllowance } from '../model/validateAllowance';
import { AmountCard } from '../ui/AmountCard';
import { ChipGroup } from '../ui/ChipGroup';
import { t } from '@/shared/i18n';

const QUICK_AMOUNTS = [100, 250, 500, 1000];

export function SendAllowanceScreen({
  route,
}: NativeStackScreenProps<RootStackParamList, 'SendAllowance'>) {
  const wallet = useWallet();
  const children = useChildren();
  const sendAllowance = useSendAllowance();
  const [selectedId, setSelectedId] = useState(route.params?.childId ?? null);
  const [amount, setAmount] = useState(Math.round(route.params?.amount ?? 0));
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const leave = useLeaveWhenDone(sendAllowance.isPending);

  const failed = [wallet, children].find(({ error, data }) => error && !data);
  const recipients = children.data?.registeredChildren.filter(
    ({ account, status }) => account && status === 'ACTIVE',
  );
  const requestedId = route.params?.childId;
  const isRequestedReady = !requestedId || recipients?.some(({ id }) => id === requestedId);
  const requestedName = children.data?.registeredChildren.find(
    ({ id }) => id === requestedId,
  )?.fullName;
  const recipient =
    recipients?.find(({ id }) => id === selectedId) ??
    (!requestedId && recipients?.length === 1 ? recipients[0] : undefined);
  const error = wallet.data ? validateAllowance(amount, wallet.data.balance) : null;

  const send = () => {
    if (!recipient) return;
    sendAllowance.mutate(
      { childId: recipient.id, amount },
      {
        onSuccess: () => {
          leave();
          setIsConfirmOpen(false);
          showToast({
            type: 'SUCCESS',
            title: t('Harçlık gönderildi'),
            message: t('{{amount}} {{name}} hesabına aktarıldı.', {
              amount: formatCurrency(amount),
              name: recipient.fullName,
            }),
          });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: t('Harçlık gönderilemedi'),
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title={t('Harçlık Gönder')}
      footer={
        recipients?.length !== 0 &&
        isRequestedReady && (
          <Button
            testID="send-allowance"
            title={t('Devam Et')}
            disabled={!recipient || !wallet.data || error !== null}
            onPress={() => {
              Keyboard.dismiss();
              setIsConfirmOpen(true);
            }}
          />
        )
      }
    >
      {wallet.data && recipients ? (
        !isRequestedReady ? (
          <EmptyState
            illustration={NoMember}
            title={requestedName ? t('Hesap Henüz Hazır Değil') : t('Hesap Bulunamadı')}
            description={
              requestedName
                ? t(
                    '{{name}} için hesap hazırlanıyor. Hesap açıldığında harçlık gönderebilirsiniz.',
                    {
                      name: requestedName,
                    },
                  )
                : t('Bu çocuk aile hesabınızda bulunmuyor.')
            }
          />
        ) : recipients.length === 0 ? (
          <EmptyState
            illustration={NoMember}
            title={t('Harçlık Gönderilecek Hesap Yok')}
            description={t('Çocuğunuzun hesabı açıldığında buradan harçlık gönderebilirsiniz.')}
          />
        ) : (
          <View style={styles.content}>
            <View style={styles.section}>
              <AppText variant="bodySBold">{t('Kime')}</AppText>
              <ChipGroup options={recipients} selectedId={recipient?.id} onSelect={setSelectedId} />
            </View>
            <View style={styles.section}>
              <AppText variant="bodySBold">{t('Tutar')}</AppText>
              <AmountCard
                testID="allowance-amount"
                label={t('Harçlık Tutarı')}
                value={amount}
                onChange={setAmount}
                quickAmounts={QUICK_AMOUNTS}
                error={error}
                hint={t('Kullanılabilir bakiyeniz: {{balance}}', {
                  balance: formatCurrency(wallet.data.balance, wallet.data.currency),
                })}
              />
            </View>
          </View>
        )
      ) : failed?.error ? (
        <ErrorState
          error={failed.error}
          retrying={failed.isFetching}
          onRetry={() => void failed.refetch()}
        />
      ) : (
        <View style={styles.content}>
          <Skeleton height={40} />
          <Skeleton height={160} />
        </View>
      )}
      {isConfirmOpen && recipient && (
        <Dialog
          title={t('Harçlığı onaylıyor musunuz?')}
          message={t('{{amount}}, {{name}} hesabına hemen aktarılacak.', {
            amount: formatCurrency(amount),
            name: recipient.fullName,
          })}
          loading={sendAllowance.isPending}
          primary={{
            label: t('Gönder'),
            onPress: () =>
              void runWithIdentity(t('Harçlık göndermek için kimliğinizi doğrulayın'), send),
          }}
          secondary={{ label: t('Vazgeç'), onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
});
