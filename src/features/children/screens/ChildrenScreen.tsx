import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Info from '@/shared/assets/illustrations/info.svg';
import NoMember from '@/shared/assets/illustrations/no-member.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
import { formatCurrency } from '@/shared/lib';
import type { RootStackParamList } from '@/shared/navigation/types';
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

import { useChildren, useRemindChild, useRemoveChild } from '../api/childrenApi';
import { getAddRestriction } from '../model/getAddRestriction';
import type { RegisteredChild } from '../model/types';
import { ChildCard } from '../ui/ChildCard';
import { FamilyMotivationCard } from '../ui/FamilyMotivationCard';
import { t } from '@/shared/i18n';

const getRemovalMessage = ({ fullName, account }: RegisteredChild) => {
  const balanceNote =
    account && account.balance > 0
      ? ` ${t('Hesapta {{balance}} bakiye bulunuyor.', {
          balance: formatCurrency(account.balance, account.currency),
        })}`
      : '';
  return `${t('{{name}} aile hesabınızdan çıkarılacak.', { name: fullName })}${balanceNote} ${t('Devam etmek istiyor musunuz?')}`;
};

export function ChildrenScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Children'>) {
  const { data, error, isFetching, refetch } = useChildren();
  const removeChild = useRemoveChild();
  const remindChild = useRemindChild();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingChild, setPendingChild] = useState<RegisteredChild | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handlePress = useCallback((child: RegisteredChild) => {
    if (child.status === 'PENDING') {
      setPendingChild(child);
    } else {
      setExpandedId((current) => (current === child.id ? null : child.id));
    }
  }, []);
  const openTransactions = useCallback(
    ({ id, fullName }: RegisteredChild) =>
      navigation.navigate('Transactions', { childId: id, childName: fullName }),
    [navigation],
  );
  const editPermissions = useCallback(
    ({ id, fullName }: RegisteredChild) =>
      navigation.navigate('Permissions', { childId: id, childName: fullName }),
    [navigation],
  );

  const sendAllowance = useCallback(
    ({ id }: RegisteredChild) => navigation.navigate('SendAllowance', { childId: id }),
    [navigation],
  );

  const cancelCard = useCallback(
    ({ id, fullName }: RegisteredChild, kind: 'PHYSICAL' | 'VIRTUAL') =>
      navigation.navigate('CancelCard', { childId: id, childName: fullName, kind }),
    [navigation],
  );

  const children = data?.registeredChildren;
  const removingChild = children?.find(({ id }) => id === removingId);
  const restriction = data ? getAddRestriction(data) : null;

  const closePending = () => setPendingChild(null);

  const remind = ({ id, fullName }: RegisteredChild) =>
    remindChild.mutate(id, {
      onSuccess: () =>
        showToast({ type: 'SUCCESS', title: t('Hatırlatma gönderildi'), message: fullName }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: t('Hatırlatma gönderilemedi'),
          message: ApiError.from(cause).message,
        }),
      onSettled: closePending,
    });

  const confirmRemoval = ({ id, fullName }: RegisteredChild) =>
    removeChild.mutate(id, {
      onSuccess: () =>
        showToast({ type: 'SUCCESS', title: t('{{name}} kaldırıldı', { name: fullName }) }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: t('Çocuk kaldırılamadı'),
          message: ApiError.from(cause).message,
        }),
      onSettled: () => setRemovingId(null),
    });

  return (
    <Screen
      title={t('Kliq Ailem')}
      contentTop={children?.length === 0 ? 17 : undefined}
      footer={
        <View style={styles.footer}>
          {restriction && (
            <AppText variant="bodySMedium" color="textMuted" style={styles.restriction}>
              {restriction}
            </AppText>
          )}
          <Button
            testID="add-child"
            title={t('Kliq Aileme Ekle')}
            disabled={!data || restriction !== null}
            onPress={() => navigation.navigate('AddChild')}
          />
        </View>
      }
    >
      {children?.length === 0 && (
        <View style={styles.motivation}>
          <FamilyMotivationCard />
        </View>
      )}
      <View style={styles.list}>
        <View style={styles.listHeader}>
          <AppText variant="bodySBold">{t('Kliq Ailem')}</AppText>
          {data && (
            <AppText
              variant="bodySRegular"
              color="textMuted"
              accessibilityLabel={t('{{total}} çocuk hakkından {{used}} tanesi kullanıldı', {
                total: data.parentInfo.maxAllowedChildren,
                used: data.registeredChildren.length,
              })}
            >
              {t('{{used}}/{{total}} çocuk', {
                used: data.registeredChildren.length,
                total: data.parentInfo.maxAllowedChildren,
              })}
            </AppText>
          )}
        </View>
        {children ? (
          children.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              expanded={child.id === expandedId}
              onPress={handlePress}
              onOpenTransactions={openTransactions}
              onEditPermissions={editPermissions}
              onSendAllowance={sendAllowance}
              onCancelCard={cancelCard}
              onRemove={setRemovingId}
            />
          ))
        ) : error ? (
          <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
        ) : (
          <>
            <Skeleton height={56} />
            <Skeleton height={56} />
          </>
        )}
        {children?.length === 0 && (
          <EmptyState
            illustration={NoMember}
            title={t('Henüz Aile Üyesi Eklemedin')}
            description={t(
              'Velisi/vasisi olduğun 18 yaşından küçük Kliq Ailem üyeleri burada listelenecek.',
            )}
          />
        )}
      </View>
      {pendingChild && (
        <Dialog
          illustration={Info}
          title={t('Bilgilendirme')}
          message={t('Üyelik süreci aktifleştirildiğinde detayları görebilirsin.')}
          loading={remindChild.isPending}
          primary={{ label: t('Tamam'), onPress: closePending }}
          secondary={{ label: t('Hatırlatma Gönder'), onPress: () => remind(pendingChild) }}
          onDismiss={closePending}
        />
      )}
      {removingChild && (
        <Dialog
          illustration={Warning}
          title={t('Çocuğu Kaldır')}
          message={getRemovalMessage(removingChild)}
          loading={removeChild.isPending}
          primary={{
            label: t('Evet, Kaldır'),
            onPress: () =>
              void runWithIdentity(t('Çocuğu kaldırmak için kimliğinizi doğrulayın'), () =>
                confirmRemoval(removingChild),
              ),
          }}
          secondary={{ label: t('Vazgeç'), onPress: () => setRemovingId(null) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  motivation: { marginBottom: 17 },
  list: { gap: spacing.l },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  footer: { gap: spacing.s },
  restriction: { textAlign: 'center' },
});
