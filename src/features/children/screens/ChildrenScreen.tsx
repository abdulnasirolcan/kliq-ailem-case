import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Info from '@/shared/assets/illustrations/info.svg';
import NoMember from '@/shared/assets/illustrations/no-member.svg';
import Warning from '@/shared/assets/illustrations/warning.svg';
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

const getRemovalMessage = ({ fullName, account }: RegisteredChild) => {
  const balanceNote =
    account && account.balance > 0 ? ` Hesapta ${account.formattedBalance} bakiye bulunuyor.` : '';
  return `${fullName} aile hesabınızdan çıkarılacak.${balanceNote} Devam etmek istiyor musunuz?`;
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
        showToast({ type: 'SUCCESS', title: 'Hatırlatma gönderildi', message: fullName }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: 'Hatırlatma gönderilemedi',
          message: ApiError.from(cause).message,
        }),
      onSettled: closePending,
    });

  const confirmRemoval = ({ id, fullName }: RegisteredChild) =>
    removeChild.mutate(id, {
      onSuccess: () => showToast({ type: 'SUCCESS', title: `${fullName} kaldırıldı` }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: 'Çocuk kaldırılamadı',
          message: ApiError.from(cause).message,
        }),
      onSettled: () => setRemovingId(null),
    });

  return (
    <Screen
      title="Kliq Ailem"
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
            title="Kliq Aileme Ekle"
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
          <AppText variant="bodySBold">Kliq Ailem</AppText>
          {data && (
            <AppText
              variant="bodySRegular"
              color="textMuted"
              accessibilityLabel={`${data.parentInfo.maxAllowedChildren} çocuk hakkından ${data.registeredChildren.length} tanesi kullanıldı`}
            >
              {data.registeredChildren.length}/{data.parentInfo.maxAllowedChildren} çocuk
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
            title="Henüz Aile Üyesi Eklemedin"
            description="Velisi/vasisi olduğun 18 yaşından küçük Kliq Ailem üyeleri burada listelenecek."
          />
        )}
      </View>
      {pendingChild && (
        <Dialog
          illustration={Info}
          title="Bilgilendirme"
          message="Üyelik süreci aktifleştirildiğinde detayları görebilirsin."
          loading={remindChild.isPending}
          primary={{ label: 'Tamam', onPress: closePending }}
          secondary={{ label: 'Hatırlatma Gönder', onPress: () => remind(pendingChild) }}
          onDismiss={closePending}
        />
      )}
      {removingChild && (
        <Dialog
          illustration={Warning}
          title="Çocuğu Kaldır"
          message={getRemovalMessage(removingChild)}
          loading={removeChild.isPending}
          primary={{
            label: 'Evet, Kaldır',
            onPress: () =>
              void runWithIdentity('Çocuğu kaldırmak için kimliğinizi doğrulayın', () =>
                confirmRemoval(removingChild),
              ),
          }}
          secondary={{ label: 'Vazgeç', onPress: () => setRemovingId(null) }}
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
