import LinkChevron from 'lucide-react-native/icons/chevron-right';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Button } from '@/shared/ui';

import type { RegisteredChild } from '../model/types';
import { ChildAccountDetails } from './ChildAccountDetails';
import { ChildAvatar } from './ChildAvatar';
import { Collapsible } from './Collapsible';

interface ChildCardProps {
  child: RegisteredChild;
  expanded: boolean;
  onToggle: (childId: string) => void;
  onOpenTransactions: (childId: string) => void;
  onEditPermissions: (childId: string) => void;
  onRemove: (childId: string) => void;
}

export const ChildCard = memo(function ChildCard({
  child,
  expanded,
  onToggle,
  onOpenTransactions,
  onEditPermissions,
  onRemove,
}: ChildCardProps) {
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(expanded ? '90deg' : '0deg', { duration: 240 }) }],
  }));

  return (
    <View style={styles.card}>
      <Pressable
        testID={`child-${child.id}`}
        accessibilityRole="button"
        accessibilityLabel={child.fullName}
        accessibilityState={{ expanded }}
        onPress={() => onToggle(child.id)}
        style={styles.header}
      >
        <ChildAvatar fullName={child.fullName} avatarUrl={child.avatarUrl} showBadge />
        <View style={styles.info}>
          <AppText variant="bodyMBold" numberOfLines={1}>
            {child.fullName}
          </AppText>
          <AppText variant="bodyXSRegular" numberOfLines={1}>
            {child.account?.formattedBalance ?? 'Hesap hazırlanıyor'}
          </AppText>
        </View>
        <Animated.View style={chevronStyle}>
          <ChevronRight />
        </Animated.View>
      </Pressable>
      <Collapsible expanded={expanded}>
        <View style={styles.details}>
          {child.account ? (
            <ChildAccountDetails account={child.account} />
          ) : (
            <AppText variant="bodySRegular" color="textMuted">
              Hesap ve kart bilgileri, hesap açılışı tamamlandığında burada görünecek.
            </AppText>
          )}
          <View style={styles.links}>
            <DetailLink
              testID={`transactions-${child.id}`}
              title="Hesap Hareketleri"
              onPress={() => onOpenTransactions(child.id)}
            />
            <DetailLink
              testID={`permissions-${child.id}`}
              title="İzinleri Düzenle"
              onPress={() => onEditPermissions(child.id)}
            />
          </View>
          <Button
            testID={`remove-${child.id}`}
            title="Çocuğu Kaldır"
            variant="danger"
            size="medium"
            onPress={() => onRemove(child.id)}
          />
        </View>
      </Collapsible>
    </View>
  );
});

interface DetailLinkProps {
  title: string;
  onPress: () => void;
  testID: string;
}

function DetailLink({ title, onPress, testID }: DetailLinkProps) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={styles.link}>
      <AppText variant="bodyMSemiBold">{title}</AppText>
      <LinkChevron size={24} strokeWidth={1.5} color={colors.text} style={styles.linkIcon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.m, backgroundColor: colors.surface, ...shadows.card },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
  },
  info: { flex: 1, gap: spacing.xs },
  details: { gap: spacing.l, padding: spacing.l, paddingTop: spacing.s },
  links: { gap: spacing.xs },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  linkIcon: { marginRight: -spacing.s },
});
