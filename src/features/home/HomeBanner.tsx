import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { useState, type ReactNode } from 'react';
import {
  FlatList,
  Pressable,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { SlideIcon, SlideIllustration, useOnboardingSlides } from '@/features/onboarding';
import financeIcon from '@/shared/assets/icons/finance.png';
import familyBanner from '@/shared/assets/illustrations/family-banner.png';
import { toTitleCase } from '@/shared/lib';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText } from '@/shared/ui';
import { t } from '@/shared/i18n';

const BANNER_HEIGHT = 114;

interface BannerSlide {
  id: string;
  testID: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  illustration: ReactNode;
  isFigmaArtwork: boolean;
}

export function HomeBanner({ onOpen }: { onOpen: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { width, fontScale } = useWindowDimensions();
  const bannerHeight = Math.round(BANNER_HEIGHT * Math.min(Math.max(fontScale, 1), 1.3));
  const { data: onboardingSlides } = useOnboardingSlides();
  const [activeIndex, setActiveIndex] = useState(0);

  const bannerWidth = width - spacing.xl * 2;
  const gradientEnd = {
    x: (bannerWidth + bannerHeight) / (2 * bannerWidth),
    y: (bannerWidth + bannerHeight) / (2 * bannerHeight),
  };

  const slides: BannerSlide[] = [
    {
      id: 'family',
      testID: 'family-banner',
      eyebrow: t('Finans İşlemleri'),
      title: t('Çocuğunun Kliq Yolculuğu Başlasın!'),
      description: t(
        'Harçlığını yönetmeyi ve sorumlu harcama yapmayı güvenli şekilde öğrenebilsin.',
      ),
      icon: <Image source={financeIcon} style={styles.financeIcon} />,
      illustration: <Image source={familyBanner} style={styles.familyIllustration} />,
      isFigmaArtwork: true,
    },
    ...(onboardingSlides ?? []).slice(1).map((slide) => ({
      id: slide.id,
      testID: `home-banner-${slide.id}`,
      eyebrow: toTitleCase(slide.badgeText),
      title: slide.title,
      description: slide.highlightBox.text,
      icon: <SlideIcon name={slide.highlightBox.icon} size={15} color={colors.onBrand} />,
      illustration: (
        <View style={styles.svgIllustration}>
          <SlideIllustration name={slide.illustrationKey} width={96} height={96} />
        </View>
      ),
      isFigmaArtwork: false,
    })),
  ];

  const handleScrollEnd = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) =>
    setActiveIndex(Math.round(nativeEvent.contentOffset.x / width));

  return (
    <View style={styles.container}>
      <FlatList
        data={slides}
        keyExtractor={({ id }) => id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item, index }) => (
          <View style={[styles.page, { width }]}>
            <Pressable
              testID={item.testID}
              accessibilityRole="button"
              accessibilityLabel={`${item.eyebrow}, ${item.title}, ${index + 1}/${slides.length}`}
              onPress={onOpen}
            >
              <LinearGradient
                colors={['#19C1FA', '#8C7BFF', '#FF648C', '#FF6064']}
                locations={[0, 0.39, 0.725, 1]}
                start={{ x: 0, y: 0 }}
                end={gradientEnd}
                style={[styles.gradient, { height: bannerHeight }]}
              >
                <View style={styles.illustration}>{item.illustration}</View>
                <View style={[styles.texts, !item.isFigmaArtwork && styles.wideTexts]}>
                  <View style={styles.top}>
                    <View style={styles.eyebrow}>
                      {item.icon}
                      <AppText variant="bodyXSRegular" color="onBrand">
                        {item.eyebrow}
                      </AppText>
                    </View>
                    <View style={styles.arrow}>
                      <ArrowRight size={20} strokeWidth={2.5} color={colors.onPrimary} />
                    </View>
                  </View>
                  <AppText
                    variant="bodyMBold"
                    color="onBrand"
                    numberOfLines={2}
                    style={styles.title}
                  >
                    {item.title}
                  </AppText>
                  <AppText
                    variant="bodyXSRegular"
                    color="onBrand"
                    numberOfLines={2}
                    style={styles.description}
                  >
                    {item.description}
                  </AppText>
                </View>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      />
      {slides.length > 1 && (
        <View
          style={styles.dots}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {slides.map(({ id }, index) => (
            <View key={id} style={[styles.dot, index === activeIndex && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: { marginTop: spacing.xl },
  page: { paddingHorizontal: spacing.xl },
  gradient: { borderRadius: radius.m, overflow: 'hidden' },
  illustration: { position: 'absolute', left: 0, bottom: 0 },
  financeIcon: { width: 18, height: 15 },
  familyIllustration: { width: 368 / 3, height: BANNER_HEIGHT },
  svgIllustration: {
    width: 108,
    paddingBottom: spacing.s,
    height: BANNER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  texts: {
    marginLeft: 380 / 3,
    paddingTop: spacing.m,
    paddingRight: spacing.m,
    paddingBottom: 10,
  },
  wideTexts: { marginLeft: 108 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 7 / 3, marginLeft: -4 / 3 },
  title: { marginTop: 7 },
  description: { marginTop: spacing.xs, lineHeight: 38 / 3 },
  arrow: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.primaryGlow,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.s, marginTop: spacing.s },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.disabled },
  dotActive: { backgroundColor: colors.primary },
}));
