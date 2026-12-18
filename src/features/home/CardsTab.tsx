import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { type CardStatus, type RegisteredChild, useChildren } from '@/features/children';
import { useWalletCards, WalletCardView } from '@/features/wallet';
import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, shadows, spacing, useColors } from '@/shared/theme';
import { AppText, Badge, ErrorState, Skeleton } from '@/shared/ui';

import { TabHeader } from './TabHeader';
import { t } from '@/shared/i18n';

const getCardStatusLabels = (): Partial<Record<CardStatus, string>> => ({
  FROZEN: t('Donduruldu'),
  INACTIVE: t('Kullanıma kapalı'),
  CANCELLED: t('İptal edildi'),
});

interface CardsTabProps {
  onOpenChildCard: (child: RegisteredChild) => void;
}

export function CardsTab({ onOpenChildCard }: CardsTabProps) {
  const styles = useStyles();
  const colors = useColors();
  const cards = useWalletCards();
  const children = useChildren();
  const childrenWithCard = children.data?.registeredChildren.filter(
    ({ account, status }) => account && status === 'ACTIVE',
  );

  return (
    <View style={styles.container}>
      <TabHeader title={t('Kartlarım')} />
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
          <AppText variant="bodySBold">{t('Kliq Kartlarım')}</AppText>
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
            <AppText variant="bodySBold">{t('Çocuklarımın Kartları')}</AppText>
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
  const colors = useColors();
  const styles = useStyles();
  const card = child.account?.card;
  if (!card) return null;
  const status = getCardStatusLabels()[card.cardStatus];
  const limit = t('Günlük limit {{amount}}', {
    amount: formatCurrency(card.dailyLimit, child.account?.currency),
  });

  return (
    <Pressable
      testID={`child-card-${child.id}`}
      accessibilityRole="button"
      accessibilityLabel={t('{{name}} kart yetkileri, {{detail}}', {
        name: child.fullName,
        detail: status ?? limit,
      })}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.texts}>
        <AppText variant="bodyMBold" numberOfLines={1}>
          {child.fullName}
        </AppText>
        <AppText variant="bodyXSRegular" color="textMuted" numberOfLines={1}>
          {card.maskedCardNumber} · {limit}
        </AppText>
      </View>
      {status && (
        <Badge label={status} tone={card.cardStatus === 'CANCELLED' ? 'error' : 'neutral'} />
      )}
      <ChevronRight color={colors.text} />
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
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
}));
