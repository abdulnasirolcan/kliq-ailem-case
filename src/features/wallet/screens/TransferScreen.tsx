import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { ApiError, useIsOnline } from '@/shared/api';
import {
  formatCurrency,
  formatIban,
  getBankName,
  isValidIdentityNumber,
  isValidTurkishIban,
} from '@/shared/lib';
import { useLeaveWhenDone } from '@/shared/navigation/useLeaveWhenDone';
import { spacing } from '@/shared/theme';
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
import type { TransferRecipient } from '../model/types';
import {
  getIbanError,
  getIdentityNumberError,
  getRecipientNameError,
  isValidRecipientName,
  validateTransferAmount,
} from '../model/validateTransfer';
import { AmountCard } from '../ui/AmountCard';
import { ClipboardIbanSuggestion } from '../ui/ClipboardIbanSuggestion';

type RecipientKind = TransferRecipient['kind'];

const RECIPIENT_TABS = [
  { key: 'IBAN', label: 'IBAN ile' },
  { key: 'IDENTITY_NUMBER', label: 'TCKN ile' },
] as const;

const QUICK_AMOUNTS = [100, 250, 500, 1000];
const IBAN_DIGITS = 24;
const IDENTITY_DIGITS = 11;
const MAX_NAME_LENGTH = 50;
const MAX_NOTE_LENGTH = 50;

const formatIbanDigits = (digits: string) =>
  digits.length > 2 ? `${digits.slice(0, 2)} ${formatIban(digits.slice(2))}` : digits;

const readIbanDigits = (text: string) => {
  const compact = text.toLocaleUpperCase('en-US').replace(/[^A-Z0-9]/g, '');
  const withoutCountry = compact.startsWith('TR') ? compact.slice(2) : compact;
  return withoutCountry.replace(/\D/g, '').slice(0, IBAN_DIGITS);
};

export function TransferScreen() {
  const wallet = useWallet();
  const options = useTransferOptions();
  const sendTransfer = useSendTransfer();
  const isOnline = useIsOnline();
  const leave = useLeaveWhenDone(sendTransfer.isPending);
  const [kind, setKind] = useState<RecipientKind>('IBAN');
  const [ibanDigits, setIbanDigits] = useState('');
  const [identityNumber, setIdentityNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [finished, setFinished] = useState({ iban: false, identity: false, name: false });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const failed = [wallet, options].find(({ error, data }) => error && !data);
  const iban = `TR${ibanDigits}`;
  const ownIban = wallet.data?.iban;
  const ibanError = getIbanError(iban, ownIban, finished.iban);
  const identityError = getIdentityNumberError(identityNumber, finished.identity);
  const nameError = getRecipientNameError(recipientName, finished.name);
  const amountError =
    wallet.data && options.data
      ? validateTransferAmount(amount, wallet.data.balance, options.data.maxAmount)
      : null;
  const bankName = ibanError ? null : getBankName(iban);

  const recipient: TransferRecipient | null =
    kind === 'IBAN'
      ? isValidTurkishIban(iban) && iban !== ownIban
        ? { kind, iban }
        : null
      : isValidIdentityNumber(identityNumber)
        ? { kind, identityNumber }
        : null;
  const canContinue =
    recipient !== null && isValidRecipientName(recipientName) && amountError === null && isOnline;
  const recipientLabel =
    recipient?.kind === 'IBAN' ? formatIban(recipient.iban) : `TCKN ${identityNumber}`;
  const name = recipientName.trim();

  const finish = (field: keyof typeof finished) =>
    setFinished((current) => ({ ...current, [field]: true }));

  const send = () => {
    if (!recipient) return;
    sendTransfer.mutate(
      { recipient, recipientName: name, amount, description: note.trim() },
      {
        onSuccess: () => {
          leave();
          setIsConfirmOpen(false);
          showToast({
            type: 'SUCCESS',
            title: 'Para gönderildi',
            message: `${formatCurrency(amount)} ${name} hesabına FAST ile aktarıldı.`,
          });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: 'Para gönderilemedi',
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title="FAST ile Gönder"
      footer={
        <Button
          testID="send-transfer"
          title="Devam Et"
          disabled={!canContinue}
          onPress={() => {
            Keyboard.dismiss();
            setIsConfirmOpen(true);
          }}
        />
      }
    >
      {wallet.data && options.data ? (
        <View style={styles.content}>
          <SegmentedTabs tabs={RECIPIENT_TABS} selected={kind} onSelect={setKind} />
          <View style={styles.section}>
            <AppText variant="bodySBold">Alıcı</AppText>
            <Card style={styles.card}>
              {kind === 'IBAN' ? (
                <>
                  {recipient === null && (
                    <ClipboardIbanSuggestion
                      ownIban={wallet.data.iban}
                      onPaste={(pasted) => {
                        setIbanDigits(readIbanDigits(pasted));
                        finish('iban');
                      }}
                    />
                  )}
                  <TextField
                    testID="transfer-iban"
                    label="IBAN"
                    prefix="TR"
                    value={formatIbanDigits(ibanDigits)}
                    onChangeText={(text) => setIbanDigits(readIbanDigits(text))}
                    onBlur={() => finish('iban')}
                    error={ibanError}
                    placeholder="00 0000 0000 0000 0000 0000 00"
                    keyboardType="number-pad"
                    autoCorrect={false}
                    textContentType="none"
                  />
                  {bankName && (
                    <AppText testID="transfer-bank" variant="bodySMedium" color="textMuted">
                      {bankName}
                    </AppText>
                  )}
                </>
              ) : (
                <>
                  <TextField
                    testID="transfer-identity"
                    label="Alıcının TCKN’si"
                    value={identityNumber}
                    onChangeText={(text) =>
                      setIdentityNumber(text.replace(/\D/g, '').slice(0, IDENTITY_DIGITS))
                    }
                    onBlur={() => finish('identity')}
                    error={identityError}
                    keyboardType="number-pad"
                    maxLength={IDENTITY_DIGITS}
                  />
                  <AppText variant="bodySRegular" color="textMuted">
                    Para, alıcının TCKN’sine tanımlı FAST Kolay Adres hesabına gönderilir.
                  </AppText>
                </>
              )}
              <TextField
                testID="transfer-name"
                label="Alıcı Adı Soyadı"
                value={recipientName}
                onChangeText={setRecipientName}
                onBlur={() => finish('name')}
                error={nameError}
                autoCapitalize="words"
                autoCorrect={false}
                textContentType="name"
                maxLength={MAX_NAME_LENGTH}
              />
            </Card>
          </View>
          <View style={styles.section}>
            <AppText variant="bodySBold">Tutar</AppText>
            <AmountCard
              testID="transfer-amount"
              label="Gönderilecek Tutar"
              value={amount}
              onChange={setAmount}
              quickAmounts={QUICK_AMOUNTS}
              error={amountError}
              hint={`Kullanılabilir bakiyeniz: ${wallet.data.formattedBalance}`}
            >
              <TextField
                testID="transfer-note"
                label="Açıklama (isteğe bağlı)"
                value={note}
                onChangeText={setNote}
                maxLength={MAX_NOTE_LENGTH}
                returnKeyType="done"
              />
            </AmountCard>
          </View>
          {!isOnline && (
            <AppText
              testID="transfer-offline"
              variant="bodySMedium"
              color="error"
              accessibilityLiveRegion="polite"
            >
              İnternet bağlantınız yok. Bağlantı geri geldiğinde gönderebilirsiniz.
            </AppText>
          )}
        </View>
      ) : failed?.error ? (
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
      {isConfirmOpen && recipient && (
        <Dialog
          title="Transferi onaylıyor musunuz?"
          message={`${formatCurrency(amount)}, ${name} (${recipientLabel}) hesabına FAST ile hemen gönderilecek.`}
          loading={sendTransfer.isPending}
          primary={{
            label: 'Gönder',
            onPress: () => void runWithIdentity('Para göndermek için kimliğinizi doğrulayın', send),
          }}
          secondary={{ label: 'Vazgeç', onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  card: { gap: spacing.l, paddingTop: spacing.xl },
});
