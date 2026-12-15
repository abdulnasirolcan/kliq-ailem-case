import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgUri } from 'react-native-svg';

import KliqBadge from '@/shared/assets/icons/kliq-badge.svg';
import { getInitials } from '@/shared/lib';
import { colors } from '@/shared/theme';
import { AppText } from '@/shared/ui';

interface ChildAvatarProps {
  fullName: string;
  avatarUrl: string;
  showBadge?: boolean;
}

export const ChildAvatar = memo(function ChildAvatar({
  fullName,
  avatarUrl,
  showBadge = false,
}: ChildAvatarProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const showImage = avatarUrl !== '' && !hasFailed;

  return (
    <View>
      <View style={[styles.circle, showImage ? styles.image : styles.initials]}>
        {showImage ? (
          <SvgUri uri={avatarUrl} width="100%" height="100%" onError={() => setHasFailed(true)} />
        ) : (
          <AppText variant="bodyMSemiBold" color="surface">
            {getInitials(fullName)}
          </AppText>
        )}
      </View>
      {showBadge && <KliqBadge style={styles.badge} />}
    </View>
  );
});

const styles = StyleSheet.create({
  circle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.disabled,
    borderRadius: 20,
    overflow: 'hidden',
  },
  image: { backgroundColor: colors.primarySoft },
  initials: { backgroundColor: colors.text },
  badge: { position: 'absolute', left: 24, top: 24 },
});
