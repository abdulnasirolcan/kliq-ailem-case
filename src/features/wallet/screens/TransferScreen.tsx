import { zodResolver } from '@hookform/resolvers/zod';
import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ScanQrCode from 'lucide-react-native/icons/scan-qr-code';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch, type Resolver } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { ApiError, useIsOnline } from '@/shared/api';
import { formatCurrency, formatIban, getBankName } from '@/shared/lib';
import { useLeaveWhenDone } from '@/shared/navigation/useLeaveWhenDone';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing, useColors } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  Dialog,
  ErrorState,
  Screen,
  SegmentedTabs,
  showToast,
  Skeleton,
  TextField,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useSendTransfer, useTransferOptions, useWallet } from '../api/walletApi';
import {
  createTransferFormSchema,
  type TransferForm,
  type TransferLimits,
} from '../model/transferSchema';
import type { TransferRecipient, Wallet } from '../model/types';
import { AmountCard } from '../ui/AmountCard';
import { ClipboardIbanSuggestion } from '../ui/ClipboardIbanSuggestion';
import { t } from '@/shared/i18n';

const getRecipientTabs = () =>
  [
    { key: 'IBAN', label: t('IBAN ile') },
    { key: 'IDENTITY_NUMBER', label: t('TCKN ile') },
  ] as const;

const QUICK_AMOUNTS = [100, 250, 500, 1000];
const IBAN_DIGITS = 24;
const IDENTITY_DIGITS = 11;
const MAX_NAME_LENGTH = 50;
const MAX_NOTE_LENGTH = 50;
const getTitle = () => t('FAST ile Gönder');

const DEFAULT_VALUES: TransferForm = {
  kind: 'IBAN',
  ibanDigits: '',
  identityNumber: '',
  recipientName: '',
  amount: 0,
  note: '',
};

const formatIbanDigits = (digits: string) =>
  digits.length > 2 ? `${digits.slice(0, 2)} ${formatIban(digits.slice(2))}` : digits;

const readIbanDigits = (text: string) => {
  const compact = text.toLocaleUpperCase('en-US').replace(/[^A-Z0-9]/g, '');
  const withoutCountry = compact.startsWith('TR') ? compact.slice(2) : compact;
  return withoutCountry.replace(/\D/g, '').slice(0, IBAN_DIGITS);
};

const toRecipient = ({ kind, ibanDigits, identityNumber }: TransferForm): TransferRecipient =>
  kind === 'IBAN' ? { kind, iban: `TR${ibanDigits}` } : { kind, identityNumber };

const resolver: Resolver<TransferForm, TransferLimits> = (values, limits, options) =>
  limits
    ? zodResolver(createTransferFormSchema(limits))(values, limits, options)
    : { values: {}, errors: {} };

const recipientLabel = (form: TransferForm) =>
  form.kind === 'IBAN' ? formatIban(`TR${form.ibanDigits}`) : `TCKN ${form.identityNumber}`;

export function TransferScreen() {
  const wallet = useWallet();
  const options = useTransferOptions();

  if (wallet.data && options.data) {
    return <TransferFormScreen wallet={wallet.data} maxAmount={options.data.maxAmount} />;
  }

  const failed = [wallet, options].find(({ error, data }) => error && !data);
  return (
    <Screen
      title={getTitle()}
      footer={<Button testID="send-transfer" title={t('Devam Et')} disabled onPress={() => {}} />}
    >
      {failed?.error ? (
        <ErrorState
          error={failed.error}
          retrying={failed.isFetching}
          onRetry={() => void failed.refetch()}
        />
      ) : (
        <View style={styles.content}>
          <Skeleton height={40} />
          <Skeleton height={180} />
          <Skeleton height={160} />
        </View>
      )}
    </Screen>
  );
}

function TransferFormScreen({ wallet, maxAmount }: { wallet: Wallet; maxAmount: number }) {
  const colors = useColors();
  const sendTransfer = useSendTransfer();
  const isOnline = useIsOnline();
  const leave = useLeaveWhenDone(sendTransfer.isPending);
  const [confirming, setConfirming] = useState<TransferForm | null>(null);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const scanned = useRoute<RouteProp<RootStackParamList, 'Transfer'>>().params?.scanned;

  const { control, formState, getValues, handleSubmit, setValue } = useForm<
    TransferForm,
    TransferLimits
  >({
    mode: 'onChange',
    defaultValues: DEFAULT_VALUES,
    context: { ownIban: wallet.iban, balance: wallet.balance, maxAmount },
    resolver,
  });

  useEffect(() => {
    if (!scanned) return;
    const touch = { shouldValidate: true, shouldTouch: true };
    setValue('kind', 'IBAN', touch);
    setValue('ibanDigits', readIbanDigits(scanned.iban), touch);
    if (scanned.name && getValues('recipientName').trim() === '') {
      setValue('recipientName', scanned.name, touch);
    }
  }, [scanned, getValues, setValue]);

  const kind = useWatch({ control, name: 'kind' });
  const ibanDigits = useWatch({ control, name: 'ibanDigits' });
  const ibanError = formState.errors.ibanDigits?.message;
  const isIbanComplete = ibanDigits.length === IBAN_DIGITS;
  const bankName = ibanError ? null : getBankName(`TR${ibanDigits}`);

  const send = (form: TransferForm) => {
    const recipientName = form.recipientName.trim();
    sendTransfer.mutate(
      {
        recipient: toRecipient(form),
        recipientName,
        amount: form.amount,
        description: form.note.trim(),
      },
      {
        onSuccess: () => {
          leave();
          setConfirming(null);
          showToast({
            type: 'SUCCESS',
            title: t('Para gönderildi'),
            message: t('{{amount}} {{name}} hesabına FAST ile aktarıldı.', {
              amount: formatCurrency(form.amount),
              name: recipientName,
            }),
          });
        },
        onError: (cause) => {
          setConfirming(null);
          showToast({
            type: 'ERROR',
            title: t('Para gönderilemedi'),
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title={getTitle()}
      footer={
        <Button
          testID="send-transfer"
          title={t('Devam Et')}
          disabled={!formState.isValid || !isOnline}
          onPress={() => {
            Keyboard.dismiss();
            void handleSubmit(setConfirming)();
          }}
        />
      }
    >
      <View style={styles.content}>
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <SegmentedTabs
              tabs={getRecipientTabs()}
              selected={field.value}
              onSelect={field.onChange}
            />
          )}
        />
        <View style={styles.section}>
          <AppText variant="bodySBold">{t('Alıcı')}</AppText>
          <Card style={styles.card}>
            {kind === 'IBAN' ? (
              <>
                {!(isIbanComplete && !ibanError) && (
                  <ClipboardIbanSuggestion
                    ownIban={wallet.iban}
                    onPaste={(pasted) =>
                      setValue('ibanDigits', readIbanDigits(pasted), {
                        shouldValidate: true,
                        shouldTouch: true,
                      })
                    }
                  />
                )}
                <Pressable
                  testID="scan-qr"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => navigation.navigate('ScanQr', { mode: 'pick' })}
                  style={styles.scan}
                >
                  <ScanQrCode size={20} strokeWidth={1.5} color={colors.info} />
                  <AppText variant="bodySBold" color="info">
                    {t('QR kod okut')}
                  </AppText>
                </Pressable>
                <Controller
                  control={control}
                  name="ibanDigits"
                  render={({ field, fieldState }) => (
                    <TextField
                      testID="transfer-iban"
                      label="IBAN"
                      prefix="TR"
                      value={formatIbanDigits(field.value)}
                      onChangeText={(text) => field.onChange(readIbanDigits(text))}
                      onBlur={field.onBlur}
                      error={fieldState.isTouched || isIbanComplete ? ibanError : null}
                      placeholder="00 0000 0000 0000 0000 0000 00"
                      kind="digits"
                    />
                  )}
                />
                {bankName && (
                  <AppText testID="transfer-bank" variant="bodySMedium" color="textMuted">
                    {bankName}
                  </AppText>
                )}
              </>
            ) : (
              <>
                <Controller
                  control={control}
                  name="identityNumber"
                  render={({ field, fieldState }) => (
                    <TextField
                      testID="transfer-identity"
                      label={t('Alıcının TCKN’si')}
                      value={field.value}
                      onChangeText={(text) =>
                        field.onChange(text.replace(/\D/g, '').slice(0, IDENTITY_DIGITS))
                      }
                      onBlur={field.onBlur}
                      error={
                        fieldState.isTouched ||
                        field.value.length === IDENTITY_DIGITS ||
                        field.value.startsWith('0')
                          ? fieldState.error?.message
                          : null
                      }
                      kind="digits"
                      maxLength={IDENTITY_DIGITS}
                    />
                  )}
                />
                <AppText variant="bodySRegular" color="textMuted">
                  {t('Para, alıcının TCKN’sine tanımlı FAST Kolay Adres hesabına gönderilir.')}
                </AppText>
              </>
            )}
            <Controller
              control={control}
              name="recipientName"
              render={({ field, fieldState }) => (
                <TextField
                  testID="transfer-name"
                  label={t('Alıcı Adı Soyadı')}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.isTouched ? fieldState.error?.message : null}
                  kind="recipientName"
                  maxLength={MAX_NAME_LENGTH}
                />
              )}
            />
          </Card>
        </View>
        <View style={styles.section}>
          <AppText variant="bodySBold">{t('Tutar')}</AppText>
          <Controller
            control={control}
            name="amount"
            render={({ field, fieldState }) => (
              <AmountCard
                testID="transfer-amount"
                label={t('Gönderilecek Tutar')}
                value={field.value}
                onChange={field.onChange}
                quickAmounts={QUICK_AMOUNTS}
                error={fieldState.error?.message ?? null}
                hint={t('Kullanılabilir bakiyeniz: {{balance}}', {
                  balance: formatCurrency(wallet.balance, wallet.currency),
                })}
              >
                <Controller
                  control={control}
                  name="note"
                  render={({ field: noteField }) => (
                    <TextField
                      testID="transfer-note"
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
        {!isOnline && (
          <AppText
            testID="transfer-offline"
            variant="bodySMedium"
            color="error"
            accessibilityLiveRegion="polite"
          >
            {t('İnternet bağlantınız yok. Bağlantı geri geldiğinde gönderebilirsiniz.')}
          </AppText>
        )}
      </View>
      {confirming && (
        <Dialog
          title={t('Transferi onaylıyor musunuz?')}
          message={t('{{amount}}, {{name}} ({{recipient}}) hesabına FAST ile hemen gönderilecek.', {
            amount: formatCurrency(confirming.amount),
            name: confirming.recipientName.trim(),
            recipient: recipientLabel(confirming),
          })}
          loading={sendTransfer.isPending}
          primary={{
            label: t('Gönder'),
            onPress: () =>
              void runWithIdentity(t('Para göndermek için kimliğinizi doğrulayın'), () =>
                send(confirming),
              ),
          }}
          secondary={{ label: t('Vazgeç'), onPress: () => setConfirming(null) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  card: { gap: spacing.l, paddingTop: spacing.xl },
  scan: { flexDirection: 'row', alignItems: 'center', gap: spacing.s, alignSelf: 'flex-start' },
});
