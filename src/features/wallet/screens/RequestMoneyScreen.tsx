import { usePreventRemove } from '@react-navigation/native';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import {
  type AmountLimit,
  createMoneyRequestSchema,
  limitedResolver,
  type MoneyRequestForm,
} from '../model/walletFormSchemas';
import { AmountCard } from '../ui/AmountCard';
import { ChipGroup } from '../ui/ChipGroup';
import { MoneyRequestCard } from '../ui/MoneyRequestCard';
import { t } from '@/shared/i18n';

const QUICK_AMOUNTS = [100, 250, 500, 1000];
const MAX_NOTE_LENGTH = 50;

export function RequestMoneyScreen() {
  const { data, error, isFetching, refetch } = useMoneyRequests();
  const createRequest = useCreateMoneyRequest();
  const cancelRequest = useCancelMoneyRequest();
  const { control, formState, handleSubmit, reset } = useForm<MoneyRequestForm, AmountLimit>({
    mode: 'onChange',
    defaultValues: { contactId: '', amount: 0, note: '' },
    context: { maxAmount: data?.maxAmount ?? 0 },
    resolver: limitedResolver(createMoneyRequestSchema),
  });
  const selectedId = useWatch({ control, name: 'contactId' });
  const [cancelling, setCancelling] = useState<MoneyRequest | null>(null);

  usePreventRemove(createRequest.isPending || cancelRequest.isPending, () => {});

  const contact = data?.contacts.find(({ id }) => id === selectedId);

  const submit = ({ amount, note }: MoneyRequestForm) => {
    if (!contact) return;
    Keyboard.dismiss();
    createRequest.mutate(
      { contactId: contact.id, amount, note: note.trim() },
      {
        onSuccess: () => {
          reset();
          showToast({
            type: 'SUCCESS',
            title: t('Para isteği gönderildi'),
            message: t('{{name}} kişisinden {{amount}} istediniz.', {
              name: contact.fullName,
              amount: formatCurrency(amount),
            }),
          });
        },
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: t('Para isteği gönderilemedi'),
            message: ApiError.from(cause).message,
          }),
      },
    );
  };

  const confirmCancel = ({ id }: MoneyRequest) =>
    cancelRequest.mutate(id, {
      onSuccess: () => showToast({ type: 'SUCCESS', title: t('Para isteği iptal edildi') }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: t('Para isteği iptal edilemedi'),
          message: ApiError.from(cause).message,
        }),
      onSettled: () => setCancelling(null),
    });

  return (
    <Screen
      title={t('Para İste')}
      footer={
        <Button
          testID="request-money"
          title={t('İstek Gönder')}
          loading={createRequest.isPending}
          disabled={!contact || !formState.isValid}
          onPress={() => void handleSubmit(submit)()}
        />
      }
    >
      {data ? (
        <View style={styles.content}>
          <View style={styles.section}>
            <AppText variant="bodySBold">{t('Kimden')}</AppText>
            <Controller
              control={control}
              name="contactId"
              render={({ field }) => (
                <ChipGroup
                  options={data.contacts}
                  selectedId={field.value}
                  onSelect={field.onChange}
                />
              )}
            />
          </View>
          <View style={styles.section}>
            <AppText variant="bodySBold">{t('Tutar')}</AppText>
            <Controller
              control={control}
              name="amount"
              render={({ field, fieldState }) => (
                <AmountCard
                  testID="request-amount"
                  label={t('İstenecek Tutar')}
                  value={field.value}
                  onChange={field.onChange}
                  quickAmounts={QUICK_AMOUNTS}
                  error={fieldState.error?.message ?? null}
                  hint={t('Karşı taraf onayladığında tutar hesabınıza geçer.')}
                >
                  <Controller
                    control={control}
                    name="note"
                    render={({ field: noteField }) => (
                      <TextField
                        testID="request-note"
                        label={t('Açıklama (isteğe bağlı)')}
                        value={noteField.value}
                        onChangeText={noteField.onChange}
                        onBlur={noteField.onBlur}
                        maxLength={MAX_NOTE_LENGTH}
                        returnKeyType="done"
                      />
                    )}
                  />
                </AmountCard>
              )}
            />
          </View>
          {data.requests.length > 0 && (
            <View style={styles.requests}>
              <AppText variant="bodySBold">{t('Bekleyen İsteklerim')}</AppText>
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
          title={t('Para isteği iptal edilsin mi?')}
          message={t('{{name}} kişisinden istediğiniz {{amount}} için istek geri çekilecek.', {
            name: cancelling.contactName,
            amount: formatCurrency(cancelling.amount),
          })}
          loading={cancelRequest.isPending}
          primary={{ label: t('İsteği İptal Et'), onPress: () => confirmCancel(cancelling) }}
          secondary={{ label: t('Vazgeç'), onPress: () => setCancelling(null) }}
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
