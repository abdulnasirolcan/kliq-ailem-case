import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { ErrorState, Screen, Skeleton } from '@/shared/ui';

import { usePermissions } from '../api/permissionsApi';
import { createPermissionDraftStore, PermissionDraftContext } from '../model/permissionDraftStore';
import type { ChildPermissions } from '../model/types';
import { type LeaveAction, PermissionsForm } from '../ui/PermissionsForm';
import { t } from '@/shared/i18n';

export function PermissionsScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'Permissions'>) {
  const { childId, childName, tabId } = route.params;
  const { data, error, isFetching, refetch } = usePermissions(childId);

  if (data) {
    return (
      <DraftProvider
        childName={childName}
        permissions={data}
        initialTabId={tabId}
        onLeave={(action) => navigation.dispatch(action)}
      />
    );
  }

  return (
    <Screen title={t('Limit ve Yetki İşlemleri')}>
      {error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.skeleton}>
          <Skeleton height={44} />
          <Skeleton height={76} />
          <Skeleton height={280} />
        </View>
      )}
    </Screen>
  );
}

interface DraftProviderProps {
  childName: string;
  permissions: ChildPermissions;
  initialTabId?: string;
  onLeave: (action: LeaveAction) => void;
}

function DraftProvider({ childName, permissions, initialTabId, onLeave }: DraftProviderProps) {
  const [store] = useState(() => createPermissionDraftStore(permissions.tabs));
  return (
    <PermissionDraftContext value={store}>
      <PermissionsForm
        childName={childName}
        permissions={permissions}
        initialTabId={initialTabId}
        onLeave={onLeave}
      />
    </PermissionDraftContext>
  );
}

const styles = StyleSheet.create({ skeleton: { gap: spacing.xl } });
