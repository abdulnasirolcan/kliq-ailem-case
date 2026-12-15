import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgUri } from 'react-native-svg';

import KliqBadge from '@/assets/icons/kliq-badge.svg';
import { AppText } from '@/components/ui';
import { colors } from '@/theme';
import { getInitials } from '@/utils/getInitials';

interface ChildAvatarProps {
  fullName: string;
  avatarUrl: string;
}

export function ChildAvatar({ fullName, avatarUrl }: ChildAvatarProps) {
  const [failed, setFailed] = useState(false);
  const initials = (
    <AppText variant="bodyMSemiBold" color="surface">
      {getInitials(fullName)}
    </AppText>
  );
  const showImage = avatarUrl !== '' && !failed;

  return (
    <View>
      <View style={[styles.circle, showImage ? styles.image : styles.initials]}>
        {showImage ? (
          <SvgUri uri={avatarUrl} width="100%" height="100%" onError={() => setFailed(true)} />
        ) : (
          initials
        )}
      </View>
      <KliqBadge style={styles.badge} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.disabled,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { backgroundColor: colors.primarySoft },
  initials: { backgroundColor: colors.text },
  badge: { position: 'absolute', left: 24, top: 24 },
});
