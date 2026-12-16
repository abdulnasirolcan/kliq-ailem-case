import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOnboardingStore } from '@/features/onboarding';
import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Badge, showToast } from '@/shared/ui';

import { BottomBar } from './BottomBar';
import { FAMILY_MENU_KEY, menuItems } from './menuItems';

const showOutOfScope = (title: string) =>
  showToast({ type: 'INFO', title, message: 'Bu özellik yakında kullanıma açılacak.' });

export function HomeScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Home'>) {
  const { top } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const hasSeenOnboarding = useOnboardingStore((state) => state.hasSeen);

  return (
    <View style={styles.container}>
      {isFocused && <StatusBar style="light" />}
      <View style={[styles.header, { paddingTop: top + spacing.l }]}>
        <AppText variant="heading4" color="surface" accessibilityRole="header">
          İşlemler
        </AppText>
      </View>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {menuItems.map(({ key, title, icon: Icon, iconBackground, isNew }) => (
          <Pressable
            key={key}
            testID={`menu-${key}`}
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={() =>
              key === FAMILY_MENU_KEY
                ? navigation.navigate(hasSeenOnboarding ? 'Children' : 'Onboarding')
                : showOutOfScope(title)
            }
            style={styles.item}
          >
            <View style={[styles.icon, { backgroundColor: iconBackground }]}>
              <Icon />
            </View>
            <AppText variant="bodyMBold" numberOfLines={1} style={styles.title}>
              {title}
            </AppText>
            {isNew && <Badge label="Yeni" tone="new" />}
            <ChevronRight style={styles.chevron} />
          </Pressable>
        ))}
      </ScrollView>
      <BottomBar onSelect={showOutOfScope} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.l,
    backgroundColor: colors.text,
  },
  list: { gap: spacing.m, padding: spacing.xl },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  icon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.s,
  },
  title: { flex: 1 },
  chevron: { marginLeft: spacing.xs },
});
