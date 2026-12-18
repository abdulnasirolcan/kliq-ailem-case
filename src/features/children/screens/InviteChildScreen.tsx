import { zodResolver } from '@hookform/resolvers/zod';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Success from '@/shared/assets/illustrations/success.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
import { applyPhoneEdit, formatPhone } from '@/shared/lib';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  Dialog,
  ErrorState,
  Screen,
  showToast,
  Skeleton,
  TextField,
  Toggle,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useAddChild, useChildren } from '../api/childrenApi';
import { inviteSchema, type InviteForm } from '../model/inviteSchema';
import type { AvailableChild, ResultModalContent } from '../model/types';
import { CountryCodeBox } from '../ui/CountryCodeBox';
import { t } from '@/shared/i18n';

const CONTRACT_LABEL = t('Kliq Aile Sözleşmesi’ni okudum, onaylıyorum.');

export function InviteChildScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'InviteChild'>) {
  const { data, error, isFetching, refetch } = useChildren();
  const [child, setChild] = useState<AvailableChild | null>(null);
  const addChild = useAddChild();
  const { control, formState, getValues, handleSubmit } = useForm<InviteForm>({
    mode: 'onTouched',
    defaultValues: { phone: '', hasAcceptedContract: false },
    resolver: zodResolver(inviteSchema),
  });
  const [result, setResult] = useState<ResultModalContent | null>(null);

  const available = data?.availableToAddChildren.find(({ id }) => id === route.params.childId);
  if (available && child === null) setChild(available);

  usePreventRemove(addChild.isPending, () => {});

  const submit = (childId: string) => {
    Keyboard.dismiss();
    addChild.mutate(
      { childId, phone: getValues('phone') },
      {
        onSuccess: setResult,
        onError: (cause) => {
          setResult(null);
          showToast({
            type: 'ERROR',
            title: t('Çocuk eklenemedi'),
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  const confirmAndSubmit = (childId: string) =>
    void runWithIdentity(t('Çocuğu eklemek için kimliğinizi doğrulayın'), () => submit(childId));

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

  const renderResult = (content: ResultModalContent, invited: AvailableChild) => {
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
              ? { label: secondaryButtonText, onPress: () => finish(invited) }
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
        caption={errorCode && t('Hata kodu: {{code}}', { code: errorCode })}
        loading={addChild.isPending}
        primary={{
          label: primaryButtonText,
          onPress: secondaryButtonText ? () => confirmAndSubmit(invited.id) : close,
        }}
        secondary={secondaryButtonText ? { label: secondaryButtonText, onPress: close } : undefined}
      />
    );
  };

  return (
    <Screen
      title={t('Aile Üyesi Ekle')}
      contentTop={spacing.l}
      footer={
        <Button
          testID="submit-child"
          title={t('Davet Gönder')}
          disabled={!child || !formState.isValid}
          loading={addChild.isPending && result === null}
          onPress={() => {
            if (child) void handleSubmit(() => confirmAndSubmit(child.id))();
          }}
        />
      }
    >
      {child ? (
        <View style={styles.form}>
          <View style={styles.phoneRow}>
            <Controller
              control={control}
              name="phone"
              render={({ field, fieldState }) => (
                <>
                  <CountryCodeBox label={t('GSM No')} isFilled={field.value !== ''} />
                  <View style={styles.phoneField}>
                    <TextField
                      testID="phone"
                      label={t('GSM No')}
                      hideLabel
                      placeholder="(___) ___ __ __"
                      kind="phone"
                      value={formatPhone(field.value)}
                      editable={!addChild.isPending}
                      error={fieldState.error?.message}
                      onBlur={field.onBlur}
                      onChangeText={(text) => field.onChange(applyPhoneEdit(field.value, text))}
                    />
                  </View>
                </>
              )}
            />
          </View>
          <TextField label="TCKN" value={child.maskedIdentityNumber} editable={false} />
          <AppText variant="bodyXSRegular" color="textMuted">
            {t(
              'Davet bağlantısı çocuğunuzun telefonuna SMS ile gönderilir. Kimlik bilgisi banka kaydınızdan alınır, yeniden girmeniz gerekmez.',
            )}
          </AppText>
          <Card style={styles.contract}>
            <View style={styles.contractText}>
              <AppText variant="bodySMedium">{CONTRACT_LABEL}</AppText>
              <Pressable
                testID="open-contract"
                accessibilityRole="link"
                hitSlop={12}
                onPress={() => {
                  Keyboard.dismiss();
                  navigation.navigate('Contract');
                }}
              >
                <AppText variant="bodySBold" color="info">
                  {t('Sözleşmeyi Oku')}
                </AppText>
              </Pressable>
            </View>
            <Controller
              control={control}
              name="hasAcceptedContract"
              render={({ field }) => (
                <Toggle
                  testID="contract"
                  value={field.value}
                  accessibilityLabel={CONTRACT_LABEL}
                  disabled={addChild.isPending}
                  onPress={() => field.onChange(!field.value)}
                />
              )}
            />
          </Card>
        </View>
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.form}>
          <Skeleton height={52} />
          <Skeleton height={52} />
        </View>
      )}
      {result && child && renderResult(result, child)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.xl },
  phoneRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.s },
  phoneField: { flex: 1 },
  contract: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  contractText: { flex: 1, gap: spacing.s },
});
