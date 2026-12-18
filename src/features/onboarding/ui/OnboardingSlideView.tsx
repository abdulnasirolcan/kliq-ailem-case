import { Pressable, ScrollView, View } from 'react-native';

import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';

import type { OnboardingSlide } from '../model/types';
import { SlideIcon, SlideIllustration } from './slideAssets';

interface OnboardingSlideViewProps {
  slide: OnboardingSlide;
  slides: OnboardingSlide[];
  width: number;
  bottomSpace: number;
  onSelect: (index: number) => void;
}

export function OnboardingSlideView({
  slide,
  slides,
  width,
  bottomSpace,
  onSelect,
}: OnboardingSlideViewProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <ScrollView
      style={{ width }}
      contentContainerStyle={[styles.page, { paddingBottom: bottomSpace }]}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.card}>
        <View style={styles.illustration}>
          <SlideIllustration name={slide.illustrationKey} />
        </View>
        <View style={styles.chips}>
          {slides.map(({ id, title, highlightBox }, index) => {
            const isActive = id === slide.id;
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityLabel={title}
                accessibilityState={{ selected: isActive }}
                onPress={() => onSelect(index)}
                style={[styles.chip, isActive && styles.activeChip]}
              >
                <SlideIcon
                  name={highlightBox.icon}
                  size={18}
                  color={isActive ? colors.surface : colors.text}
                />
              </Pressable>
            );
          })}
        </View>
        <View style={styles.texts}>
          <AppText variant="bodyXSBold" color="info">
            {slide.badgeText}
          </AppText>
          <AppText variant="bodyLBold" accessibilityRole="header">
            {slide.title}
          </AppText>
          <AppText variant="bodyMMedium">{slide.description}</AppText>
        </View>
      </Card>
      <View style={styles.highlight}>
        <SlideIcon name={slide.highlightBox.icon} size={24} color={colors.text} />
        <AppText variant="bodySMedium" style={styles.highlightText}>
          {slide.highlightBox.text}
        </AppText>
      </View>
    </ScrollView>
  );
}

const useStyles = createStyles((colors) => ({
  page: { gap: spacing.l, paddingHorizontal: spacing.xl, paddingTop: spacing.l },
  card: { gap: 32, paddingHorizontal: spacing.m, paddingVertical: spacing.xl, borderRadius: 16 },
  illustration: { height: 200, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', gap: spacing.s },
  chip: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: radius.pill,
  },
  activeChip: { backgroundColor: colors.text },
  texts: { gap: spacing.m },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    padding: spacing.l,
    borderRadius: radius.m,
    backgroundColor: colors.successSoft,
  },
  highlightText: { flex: 1 },
}));
