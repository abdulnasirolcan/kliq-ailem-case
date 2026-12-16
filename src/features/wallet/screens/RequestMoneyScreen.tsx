import { usePreventRemove } from '@react-navigation/native';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import { formatCurrency } from '@/shared/lib';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Dialog,
  ErrorState,
  Screen,
  showToast,
  Skeleton,
  TextField,
} from '@/shared/ui';

import { useCancelMoneyRequest, useCreateMoneyRequest, useMoneyRequests } from '../api/walletApi';
import type { MoneyRequest } from '../model/types';
import { validateAmount } from '../model/validateAmount';
import { AmountCard } from '../ui/AmountCard';
import { ChipGroup } from '../ui/ChipGroup';
import { MoneyRequestCard } from '../ui/MoneyRequestCard';

const QUICK_AMOUNTS = [100, 250, 500, 1000];
const MAX_NOTE_LENGTH = 50;

export function RequestMoneyScreen() {
  const { data, error, isFetching, refetch } = useMoneyRequests();
  const createRequest = useCreateMoneyRequest();
  const cancelRequest = useCancelMoneyRequest();
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [cancelling, setCancelling] = useState<MoneyRequest | null>(null);

  usePreventRemove(createRequest.isPending || cancelRequest.isPending, () => {});

  const contact = data?.contacts.find(({ id }) => id === selectedId);
  const amountError = data ? validateAmount(amount, data.maxAmount) : null;

  const submit = () => {
    if (!contact) return;
    Keyboard.dismiss();
    createRequest.mutate(
      { contactId: contact.id, amount, note: note.trim() },
      {
        onSuccess: () => {
          setSelectedId(undefined);
          setAmount(0);
          setNote('');
          showToast({
            type: 'SUCCESS',
            title: 'Para isteği gönderildi',
            message: `${contact.fullName} kişisinden ${formatCurrency(amount)} istediniz.`,
          });
        },
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: 'Para isteği gönderilemedi',
            message: ApiError.from(cause).message,
          }),
      },
    );
  };

  const confirmCancel = ({ id }: MoneyRequest) =>
    cancelRequest.mutate(id, {
      onSuccess: () => showToast({ type: 'SUCCESS', title: 'Para isteği iptal edildi' }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: 'Para isteği iptal edilemedi',
          message: ApiError.from(cause).message,
        }),
      onSettled: () => setCancelling(null),
    });

  return (
    <Screen
      title="Para İste"
      footer={
        <Button
          testID="request-money"
          title="İstek Gönder"
          loading={createRequest.isPending}
          disabled={!contact || amountError !== null}
          onPress={submit}
        />
      }
    >
      {data ? (
        <View style={styles.content}>
          <View style={styles.section}>
            <AppText variant="bodySBold">Kimden</AppText>
            <ChipGroup options={data.contacts} selectedId={selectedId} onSelect={setSelectedId} />
          </View>
          <View style={styles.section}>
            <AppText variant="bodySBold">Tutar</AppText>
            <AmountCard
              testID="request-amount"
              label="İstenecek Tutar"
              value={amount}
              onChange={setAmount}
              quickAmounts={QUICK_AMOUNTS}
              error={amountError}
              hint="Karşı taraf onayladığında tutar hesabınıza geçer."
            >
              <TextField
                testID="request-note"
                label="Açıklama (isteğe bağlı)"
                value={note}
                onChangeText={setNote}
                maxLength={MAX_NOTE_LENGTH}
                returnKeyType="done"
              />
            </AmountCard>
          </View>
          {data.requests.length > 0 && (
            <View style={styles.requests}>
              <AppText variant="bodySBold">Bekleyen İsteklerim</AppText>
              {data.requests.map((request) => (
                <MoneyRequestCard key={request.id} request={request} onCancel={setCancelling} />
              ))}
            </View>
          )}
        </View>
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.content}>
          <Skeleton height={40} />
          <Skeleton height={220} />
        </View>
      )}
      {cancelling && (
        <Dialog
          title="Para isteği iptal edilsin mi?"
          message={`${cancelling.contactName} kişisinden istediğiniz ${formatCurrency(cancelling.amount)} için istek geri çekilecek.`}
          loading={cancelRequest.isPending}
          primary={{ label: 'İsteği İptal Et', onPress: () => confirmCancel(cancelling) }}
          secondary={{ label: 'Vazgeç', onPress: () => setCancelling(null) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  requests: { gap: spacing.m },
});
