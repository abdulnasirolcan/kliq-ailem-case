import { usePreventRemove } from '@react-navigation/native';
import { type ComponentProps, Fragment, useCallback, useContext, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Warning from '@/shared/assets/illustrations/warning.svg';
import { formatDateTime } from '@/shared/lib';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  Dialog,
  LoadingOverlay,
  Screen,
  SegmentedTabs,
  showToast,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useSavePermissions } from '../api/permissionsApi';
import {
  PermissionDraftContext,
  selectCanSave,
  selectIsDirty,
  selectUpdate,
  usePermissionDraft,
} from '../model/permissionDraftStore';
import { collectLimits } from '../model/limitRules';
import { describeChanges, type PermissionChange } from '../model/permissionRules';
import {
  type ChildPermissions,
  type LimitAmounts,
  type Permission,
  VIRTUAL_CARD_TAB_ID,
} from '../model/types';
import { CardSummary } from './CardSummary';
import { ChangeSummary } from './ChangeSummary';
import { LimitField } from './LimitField';
import { PermissionRow } from './PermissionRow';
import { t } from '@/shared/i18n';

const ACCOUNT_TAB_ID = 'ACCOUNT_PERMISSIONS';

type OpenDialog =
  | { type: 'enable'; permission: Permission }
  | { type: 'save'; changes: PermissionChange[]; amounts: LimitAmounts }
  | { type: 'discard'; leave: () => void };

interface PermissionsFormProps {
  childName: string;
  permissions: ChildPermissions;
  initialTabId?: string;
  onLeave: (action: LeaveAction) => void;
}

export type LeaveAction = Parameters<Parameters<typeof usePreventRemove>[1]>[0]['data']['action'];

export function PermissionsForm({
  childName,
  permissions,
  initialTabId,
  onLeave,
}: PermissionsFormProps) {
  const { childId, lastUpdatedAt, tabs, notifications } = permissions;
  const store = useContext(PermissionDraftContext);
  const isDirty = usePermissionDraft(selectIsDirty);
  const canSave = usePermissionDraft(selectCanSave);
  const toggle = usePermissionDraft((state) => state.toggle);
  const sync = usePermissionDraft((state) => state.sync);
  const savePermissions = useSavePermissions(childId);
  const [selectedTabId, setSelectedTabId] = useState(initialTabId ?? tabs[0]?.tabId ?? '');
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const isSaving = savePermissions.isPending;

  usePreventRemove(isDirty || isSaving, ({ data }) => {
    if (!isSaving) setDialog({ type: 'discard', leave: () => onLeave(data.action) });
  });

  const tab = tabs.find(({ tabId }) => tabId === selectedTabId);
  const masterLimits = tab?.limits?.filter(
    ({ permissionId }) => permissionId === tab.masterToggle.id,
  );
  const closeDialog = () => setDialog(null);
  const confirmEnable = useCallback(
    (permission: Permission) => setDialog({ type: 'enable', permission }),
    [],
  );

  const confirmSave = () => {
    if (!store) return;
    Keyboard.dismiss();
    const state = store.getState();
    setDialog({
      type: 'save',
      changes: describeChanges(tabs, state.saved, state.draft),
      amounts: selectUpdate(state).limits,
    });
  };

  const save = () => {
    if (!store) return;
    closeDialog();
    savePermissions.mutate(selectUpdate(store.getState()), {
      onSuccess: (updated) => {
        sync(updated.tabs);
        const { title, message } = notifications.saveSuccessToast;
        showToast({ type: 'SUCCESS', title, message });
      },
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: t('Değişiklikler kaydedilemedi'),
          message: ApiError.from(cause).message,
        }),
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
            label: t('Onayla'),
            onPress: () => {
              toggle(open.permission.id);
              closeDialog();
            },
          },
          secondary: { label: t('Vazgeç'), onPress: closeDialog },
        };
      case 'save':
        return {
          title: saveConfirmationModal.title,
          message: saveConfirmationModal.description,
          children: (
            <ChangeSummary
              changes={open.changes}
              limits={collectLimits(tabs)}
              amounts={open.amounts}
            />
          ),
          primary: {
            label: saveConfirmationModal.confirmButtonText,
            onPress: () =>
              void runWithIdentity(
                t('İzin değişikliklerini kaydetmek için kimliğinizi doğrulayın'),
                save,
              ),
          },
          secondary: { label: saveConfirmationModal.cancelButtonText, onPress: closeDialog },
        };
      case 'discard':
        return {
          illustration: Warning,
          title: t('Kaydedilmemiş değişiklikler var'),
          message: t('Bu ekrandan çıkarsanız yaptığınız izin değişiklikleri kaybolacak.'),
          primary: { label: t('Düzenlemeye Dön'), onPress: closeDialog },
          secondary: {
            label: t('Kaydetmeden Çık'),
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
    <>
      <Screen
        title={t('Limit ve Yetki İşlemleri')}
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
            title={t('Kart Ayarlarını Güncelle')}
            disabled={!canSave}
            onPress={confirmSave}
          />
        }
      >
        {tab && (
          <View style={styles.content}>
            {tab.cardSummary && (
              <CardSummary
                card={tab.cardSummary}
                isActive={tab.masterToggle.isEnabled}
                isVirtual={tab.tabId === VIRTUAL_CARD_TAB_ID}
              />
            )}
            {tab.tabId !== ACCOUNT_TAB_ID && !tab.cardSummary && (
              <AppText variant="bodySRegular" color="textMuted">
                {t('Kart henüz hazır değil. Seçimleriniz kart kullanıma açıldığında geçerli olur.')}
              </AppText>
            )}
            {tab.cardSummary?.isCancelled ? (
              <AppText variant="bodySRegular" color="textMuted">
                {t('Bu kart iptal edildi; izinleri ve limiti değiştirilemez.')}
              </AppText>
            ) : (
              <>
                <Card>
                  <PermissionRow
                    key={tab.masterToggle.id}
                    permission={tab.masterToggle}
                    onConfirmEnable={confirmEnable}
                  />
                </Card>
                {masterLimits?.map((limit) => (
                  <Card key={limit.id} style={styles.limit}>
                    <LimitField limit={limit} />
                  </Card>
                ))}
                <View style={styles.section}>
                  <AppText variant="bodySBold">{tab.tabTitle}</AppText>
                  <Card style={styles.permissions}>
                    {tab.permissions.map((permission) => (
                      <Fragment key={permission.id}>
                        <PermissionRow permission={permission} onConfirmEnable={confirmEnable} />
                        {tab.limits
                          ?.filter(({ permissionId }) => permissionId === permission.id)
                          .map((limit) => (
                            <LimitField key={limit.id} limit={limit} hiddenWhenOff />
                          ))}
                      </Fragment>
                    ))}
                  </Card>
                </View>
              </>
            )}
            <AppText variant="bodyXSRegular" color="textMuted" style={styles.updatedAt}>
              {t('Son güncelleme: {{date}}', { date: formatDateTime(lastUpdatedAt) })}
            </AppText>
          </View>
        )}
        {dialog && <Dialog {...getDialogProps(dialog)} />}
      </Screen>
      {isSaving && <LoadingOverlay label={t('Değişiklikler kaydediliyor')} />}
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  updatedAt: { textAlign: 'center' },
  section: { gap: spacing.s },
  permissions: { gap: spacing.xl },
  limit: { paddingTop: spacing.xl },
});
