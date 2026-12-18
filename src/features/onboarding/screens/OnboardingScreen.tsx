import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { Button, ErrorState, Screen, Skeleton, useBottomInset } from '@/shared/ui';

import { useOnboardingSlides } from '../api/useOnboardingSlides';
import { useOnboardingStore } from '../model/onboardingStore';
import type { OnboardingSlide } from '../model/types';
import { OnboardingSlideView } from '../ui/OnboardingSlideView';
import { t } from '@/shared/i18n';

const CTA_SPACE = 53 + spacing.xl;

export function OnboardingScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Onboarding'>) {
  const { data: slides, error, isFetching, refetch } = useOnboardingSlides();
  const markSeen = useOnboardingStore((state) => state.markSeen);
  const { width } = useWindowDimensions();
  const bottomSpace = useBottomInset() + CTA_SPACE;
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [index, setIndex] = useState(0);

  const currentSlide = slides?.[index];

  const goTo = (nextIndex: number) => {
    setIndex(nextIndex);
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
  };

  const handleNext = () => {
    if (slides && index < slides.length - 1) {
      goTo(index + 1);
      return;
    }
    markSeen();
    navigation.reset({
      index: 2,
      routes: [{ name: 'Home' }, { name: 'Children' }, { name: 'AddChild' }],
    });
  };

  return (
    <Screen
      title={t('Kliq Ailem')}
      scrollable={false}
      footer={
        currentSlide && (
          <Button testID="onboarding-next" title={currentSlide.ctaText} onPress={handleNext} />
        )
      }
    >
      {slides ? (
        <FlatList
          ref={listRef}
          testID="onboarding-pager"
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={({ id }) => id}
          getItemLayout={(_, itemIndex) => ({
            length: width,
            offset: width * itemIndex,
            index: itemIndex,
          })}
          onMomentumScrollEnd={({ nativeEvent }) =>
            setIndex(Math.round(nativeEvent.contentOffset.x / width))
          }
          renderItem={({ item }) => (
            <OnboardingSlideView
              slide={item}
              slides={slides}
              width={width}
              bottomSpace={bottomSpace}
              onSelect={goTo}
            />
          )}
        />
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.skeleton}>
          <Skeleton height={430} />
          <Skeleton height={56} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: spacing.l, paddingHorizontal: spacing.xl, paddingTop: spacing.l },
});
