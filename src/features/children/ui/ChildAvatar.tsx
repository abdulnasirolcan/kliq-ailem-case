import { memo, useState } from 'react';
import { Image } from 'expo-image';
import { View } from 'react-native';

import KliqBadge from '@/shared/assets/icons/kliq-badge.svg';
import personPlaceholder from '@/shared/assets/icons/person-placeholder.png';
import { getInitials } from '@/shared/lib';
import { createStyles } from '@/shared/theme';
import { AppText } from '@/shared/ui';

interface ChildAvatarProps {
  fullName: string;
  avatarUrl: string;
  showBadge?: boolean;
  isPending?: boolean;
}

export const ChildAvatar = memo(function ChildAvatar({
  fullName,
  avatarUrl,
  showBadge = false,
  isPending = false,
}: ChildAvatarProps) {
  const styles = useStyles();
  const [hasFailed, setHasFailed] = useState(false);
  const showImage = avatarUrl !== '' && !hasFailed;

  if (isPending) {
    return (
      <View style={[styles.circle, styles.pending]}>
        <Image source={personPlaceholder} style={styles.placeholder} />
      </View>
    );
  }

  return (
    <View>
      <View style={[styles.circle, showImage ? styles.image : styles.initials]}>
        {showImage ? (
          <Image
            source={{ uri: avatarUrl }}
            cachePolicy="memory-disk"
            contentFit="cover"
            transition={150}
            onError={() => setHasFailed(true)}
            style={styles.photo}
          />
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

const useStyles = createStyles((colors) => ({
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
  pending: { borderWidth: 0, backgroundColor: colors.border },
  placeholder: { width: 16, height: 22 },
  photo: { width: '100%', height: '100%' },
  badge: { position: 'absolute', left: 24, top: 24 },
}));
