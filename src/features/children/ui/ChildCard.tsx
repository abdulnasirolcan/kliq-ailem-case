import LinkChevron from 'lucide-react-native/icons/chevron-right';
import { memo } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { usePendingApprovalCount } from '@/features/transactions';
import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, shadows, spacing, useColors } from '@/shared/theme';
import { AppText, Badge, Button } from '@/shared/ui';

import type { RegisteredChild } from '../model/types';
import { ChildAccountDetails } from './ChildAccountDetails';
import { ChildAvatar } from './ChildAvatar';
import { Collapsible } from './Collapsible';
import { t } from '@/shared/i18n';

interface ChildCardProps {
  child: RegisteredChild;
  expanded: boolean;
  onPress: (child: RegisteredChild) => void;
  onOpenTransactions: (child: RegisteredChild) => void;
  onEditPermissions: (child: RegisteredChild) => void;
  onSendAllowance: (child: RegisteredChild) => void;
  onCancelCard: (child: RegisteredChild, kind: 'PHYSICAL' | 'VIRTUAL') => void;
  onRemove: (childId: string) => void;
}

function getAccessibilityLabel({ fullName, status }: RegisteredChild, pendingCount: number) {
  if (status === 'PENDING') return t('{{name}}, üyelik onay bekliyor', { name: fullName });
  return pendingCount > 0
    ? t('{{name}}, {{count}} işlem onay bekliyor', { name: fullName, count: pendingCount })
    : fullName;
}

export const ChildCard = memo(function ChildCard({
  child,
  expanded,
  onPress,
  onOpenTransactions,
  onEditPermissions,
  onSendAllowance,
  onCancelCard,
  onRemove,
}: ChildCardProps) {
  const colors = useColors();
  const styles = useStyles();
  const isMembershipPending = child.status === 'PENDING';
  const pendingCount = usePendingApprovalCount(child.id);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(expanded ? '90deg' : '0deg', { duration: 240 }) }],
  }));

  return (
    <View style={styles.card}>
      <Pressable
        testID={`child-${child.id}`}
        accessibilityRole="button"
        accessibilityLabel={getAccessibilityLabel(child, pendingCount)}
        accessibilityState={{ expanded }}
        onPress={() => onPress(child)}
        style={styles.header}
      >
        <ChildAvatar
          fullName={child.fullName}
          avatarUrl={child.avatarUrl}
          showBadge={!isMembershipPending}
          isPending={isMembershipPending}
        />
        <View style={styles.info}>
          <AppText variant="bodyMBold" numberOfLines={1}>
            {child.fullName}
          </AppText>
          <AppText variant="bodyXSRegular" numberOfLines={1}>
            {child.account
              ? formatCurrency(child.account.balance, child.account.currency)
              : t('Hesap hazırlanıyor')}
          </AppText>
        </View>
        {isMembershipPending ? (
          <Badge label={t('Onay Bekliyor')} tone="neutral" />
        ) : (
          pendingCount > 0 && (
            <Badge label={t('{{count}} onay', { count: pendingCount })} tone="new" />
          )
        )}
        <Animated.View style={chevronStyle}>
          <ChevronRight color={colors.text} />
        </Animated.View>
      </Pressable>
      <Collapsible expanded={expanded}>
        <View style={styles.details}>
          {child.account ? (
            <ChildAccountDetails account={child.account} />
          ) : (
            <AppText variant="bodySRegular" color="textMuted">
              {t('Hesap ve kart bilgileri, hesap açılışı tamamlandığında burada görünecek.')}
            </AppText>
          )}
          <View style={styles.links}>
            <DetailLink
              testID={`transactions-${child.id}`}
              title={t('Hesap Hareketleri')}
              onPress={() => onOpenTransactions(child)}
            />
            <DetailLink
              testID={`permissions-${child.id}`}
              title={t('İzinleri Düzenle')}
              onPress={() => onEditPermissions(child)}
            />
            {child.account && (
              <>
                <DetailLink
                  testID={`cancel-card-${child.id}`}
                  title={t('Fiziki Kart Kayıp / Çalıntı / İptal')}
                  onPress={() => onCancelCard(child, 'PHYSICAL')}
                />
                <DetailLink
                  testID={`cancel-virtual-card-${child.id}`}
                  title={t('Sanal Kart İptal')}
                  onPress={() => onCancelCard(child, 'VIRTUAL')}
                />
                <DetailLink
                  testID={`allowance-${child.id}`}
                  title={t('Harçlık Gönder')}
                  onPress={() => onSendAllowance(child)}
                />
              </>
            )}
          </View>
          <Button
            testID={`remove-${child.id}`}
            title={t('Çocuğu Kaldır')}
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
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={styles.link}>
      <AppText variant="bodyMSemiBold">{title}</AppText>
      <LinkChevron size={24} strokeWidth={1.5} color={colors.text} style={styles.linkIcon} />
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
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
}));
