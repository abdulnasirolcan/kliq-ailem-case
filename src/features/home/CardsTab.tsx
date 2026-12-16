import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { type RegisteredChild, useChildren } from '@/features/children';
import { useWalletCards, WalletCardView } from '@/features/wallet';
import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { formatCurrency } from '@/shared/lib';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, ErrorState, Skeleton } from '@/shared/ui';

import { TabHeader } from './TabHeader';

interface CardsTabProps {
  onOpenChildCard: (child: RegisteredChild) => void;
}

export function CardsTab({ onOpenChildCard }: CardsTabProps) {
  const cards = useWalletCards();
  const children = useChildren();
  const childrenWithCard = children.data?.registeredChildren.filter(
    ({ account, status }) => account && status === 'ACTIVE',
  );

  return (
    <View style={styles.container}>
      <TabHeader title="Kartlarım" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={cards.isRefetching || children.isRefetching}
            onRefresh={() => {
              void cards.refetch();
              void children.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.section}>
          <AppText variant="bodySBold">Kliq Kartlarım</AppText>
          {cards.data ? (
            cards.data.map((card) => <WalletCardView key={card.id} card={card} />)
          ) : cards.error ? (
            <ErrorState error={cards.error} retrying={cards.isFetching} onRetry={cards.refetch} />
          ) : (
            <Skeleton height={248} />
          )}
        </View>
        {childrenWithCard && childrenWithCard.length > 0 && (
          <View style={styles.section}>
            <AppText variant="bodySBold">Çocuklarımın Kartları</AppText>
            {childrenWithCard.map((child) => (
              <ChildCardRow key={child.id} child={child} onPress={() => onOpenChildCard(child)} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function ChildCardRow({ child, onPress }: { child: RegisteredChild; onPress: () => void }) {
  const card = child.account?.card;
  if (!card) return null;
  const detail =
    card.cardStatus === 'CANCELLED'
      ? 'İptal edildi'
      : `Günlük limit ${formatCurrency(card.dailyLimit)}`;

  return (
    <Pressable
      testID={`child-card-${child.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${child.fullName} kart yetkileri, ${detail}`}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.texts}>
        <AppText variant="bodyMBold" numberOfLines={1}>
          {child.fullName}
        </AppText>
        <AppText variant="bodyXSRegular" color="textMuted" numberOfLines={1}>
          {card.maskedCardNumber} · {detail}
        </AppText>
      </View>
      <ChevronRight />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { gap: spacing.xl, padding: spacing.xl },
  section: { gap: spacing.m },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  texts: { flex: 1, gap: spacing.xs },
});
