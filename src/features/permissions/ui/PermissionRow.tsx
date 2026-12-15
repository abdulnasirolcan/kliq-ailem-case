import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { AppText, Toggle } from '@/shared/ui';

import { selectIsEnabled, selectIsLocked, usePermissionDraft } from '../model/permissionDraftStore';
import type { Permission, PermissionToggle } from '../model/types';

interface PermissionRowProps {
  permission: PermissionToggle | Permission;
  onConfirmEnable: (permission: Permission) => void;
}

const needsConfirmation = (permission: PermissionToggle | Permission): permission is Permission =>
  'requiresConfirmationOnEnable' in permission && permission.requiresConfirmationOnEnable;

export const PermissionRow = memo(function PermissionRow({
  permission,
  onConfirmEnable,
}: PermissionRowProps) {
  const { id, title, description } = permission;
  const isEnabled = usePermissionDraft(selectIsEnabled(id));
  const isLocked = usePermissionDraft(selectIsLocked(id));
  const toggle = usePermissionDraft((state) => state.toggle);

  const handlePress = () => {
    if (!isEnabled && needsConfirmation(permission)) {
      onConfirmEnable(permission);
    } else {
      toggle(id);
    }
  };

  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <AppText variant="bodyMSemiBold" color={isLocked ? 'textDisabled' : 'text'}>
          {title}
        </AppText>
        <AppText variant="bodyXSRegular" color={isLocked ? 'textDisabled' : 'textMuted'}>
          {description}
        </AppText>
      </View>
      <Toggle
        testID={id}
        value={isEnabled}
        disabled={isLocked}
        accessibilityLabel={title}
        onPress={handlePress}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  texts: { flex: 1, gap: spacing.xs },
});
