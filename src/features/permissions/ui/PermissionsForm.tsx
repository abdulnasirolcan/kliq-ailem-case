import { usePreventRemove } from '@react-navigation/native';
import { type ComponentProps, useContext, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Warning from '@/shared/assets/illustrations/warning.svg';
import { spacing } from '@/shared/theme';
import { AppText, Button, Card, Dialog, Screen, SegmentedTabs, showToast } from '@/shared/ui';

import { useSavePermissions } from '../api/permissionsApi';
import {
  PermissionDraftContext,
  selectIsDirty,
  selectValuesToSave,
  usePermissionDraft,
} from '../model/permissionDraftStore';
import type { ChildPermissions, Permission } from '../model/types';
import { CardSummary } from './CardSummary';
import { PermissionRow } from './PermissionRow';

type OpenDialog =
  | { type: 'enable'; permission: Permission }
  | { type: 'save' }
  | { type: 'discard'; leave: () => void };

interface PermissionsFormProps {
  permissions: ChildPermissions;
  onLeave: (action: LeaveAction) => void;
}

export type LeaveAction = Parameters<Parameters<typeof usePreventRemove>[1]>[0]['data']['action'];

export function PermissionsForm({ permissions, onLeave }: PermissionsFormProps) {
  const { childId, tabs, notifications } = permissions;
  const store = useContext(PermissionDraftContext);
  const isDirty = usePermissionDraft(selectIsDirty);
  const toggle = usePermissionDraft((state) => state.toggle);
  const sync = usePermissionDraft((state) => state.sync);
  const savePermissions = useSavePermissions(childId);
  const [selectedTabId, setSelectedTabId] = useState(tabs[0]?.tabId ?? '');
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  usePreventRemove(isDirty, ({ data }) =>
    setDialog({ type: 'discard', leave: () => onLeave(data.action) }),
  );

  const tab = tabs.find(({ tabId }) => tabId === selectedTabId);
  const closeDialog = () => setDialog(null);
  const confirmEnable = (permission: Permission) => setDialog({ type: 'enable', permission });

  const save = () => {
    if (!store) return;
    savePermissions.mutate(selectValuesToSave(store.getState()), {
      onSuccess: (updated) => {
        sync(updated.tabs);
        const { title, message } = notifications.saveSuccessToast;
        showToast({ type: 'SUCCESS', title, message });
      },
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: 'Değişiklikler kaydedilemedi',
          message: ApiError.from(cause).message,
        }),
      onSettled: closeDialog,
    });
  };

  const getDialogProps = (open: OpenDialog): ComponentProps<typeof Dialog> => {
    const { saveConfirmationModal } = notifications;
    switch (open.type) {
      case 'enable':
        return {
          illustration: Warning,
          title: open.permission.title,
          message: open.permission.confirmationWarning ?? open.permission.description,
          primary: {
            label: 'Onayla',
            onPress: () => {
              toggle(open.permission.id);
              closeDialog();
            },
          },
          secondary: { label: 'Vazgeç', onPress: closeDialog },
        };
      case 'save':
        return {
          title: saveConfirmationModal.title,
          message: saveConfirmationModal.description,
          loading: savePermissions.isPending,
          primary: { label: saveConfirmationModal.confirmButtonText, onPress: save },
          secondary: { label: saveConfirmationModal.cancelButtonText, onPress: closeDialog },
        };
      case 'discard':
        return {
          illustration: Warning,
          title: 'Kaydedilmemiş değişiklikler var',
          message: 'Bu ekrandan çıkarsanız yaptığınız izin değişiklikleri kaybolacak.',
          primary: { label: 'Düzenlemeye Dön', onPress: closeDialog },
          secondary: {
            label: 'Kaydetmeden Çık',
            onPress: () => {
              closeDialog();
              open.leave();
            },
          },
          onDismiss: closeDialog,
        };
    }
  };

  return (
    <Screen
      title="Limit ve Yetki İşlemleri"
      stickyHeader={
        <SegmentedTabs
          tabs={tabs.map(({ tabId, tabTitle }) => ({ key: tabId, label: tabTitle }))}
          selected={selectedTabId}
          onSelect={setSelectedTabId}
        />
      }
      footer={
        <Button
          testID="save-permissions"
          title="Değişiklikleri Kaydet"
          disabled={!isDirty}
          onPress={() => setDialog({ type: 'save' })}
        />
      }
    >
      {tab && (
        <View style={styles.content}>
          {tab.cardSummary && (
            <CardSummary card={tab.cardSummary} isActive={tab.masterToggle.isEnabled} />
          )}
          <Card>
            <PermissionRow
              key={tab.masterToggle.id}
              permission={tab.masterToggle}
              onConfirmEnable={confirmEnable}
            />
          </Card>
          <View style={styles.section}>
            <AppText variant="bodySBold">{tab.tabTitle}</AppText>
            <Card style={styles.permissions}>
              {tab.permissions.map((permission) => (
                <PermissionRow
                  key={permission.id}
                  permission={permission}
                  onConfirmEnable={confirmEnable}
                />
              ))}
            </Card>
          </View>
        </View>
      )}
      {dialog && <Dialog {...getDialogProps(dialog)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  permissions: { gap: spacing.xl },
});
