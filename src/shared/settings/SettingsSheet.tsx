import X from 'lucide-react-native/icons/x';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { t, useLanguage } from '@/shared/i18n';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, RadioRow, useBottomInset } from '@/shared/ui';

import { type LanguagePreference, type ThemePreference, useSettings } from './settingsStore';

const getThemeOptions = (): { key: ThemePreference; title: string; description?: string }[] => [
  { key: 'system', title: t('Sistem'), description: t('Telefonun temasını izler') },
  { key: 'light', title: t('Açık') },
  { key: 'dark', title: t('Koyu') },
];

const getLanguageOptions = (): {
  key: LanguagePreference;
  title: string;
  description?: string;
}[] => [
  { key: 'system', title: t('Cihaz dili'), description: t('Telefonun dilini izler') },
  { key: 'tr', title: 'Türkçe' },
  { key: 'en', title: 'English' },
];

export function SettingsSheet() {
  useLanguage();
  const styles = useStyles();
  const colors = useColors();
  const bottom = useBottomInset();
  const isOpen = useSettings((state) => state.isSheetOpen);
  const theme = useSettings((state) => state.theme);
  const language = useSettings((state) => state.language);
  const setTheme = useSettings((state) => state.setTheme);
  const setLanguage = useSettings((state) => state.setLanguage);
  const close = useSettings((state) => state.closeSheet);

  if (!isOpen) return null;

  return (
    <Modal transparent animationType="slide" onRequestClose={close}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Kapat')}
        style={styles.backdrop}
        onPress={close}
      />
      <View
        testID="settings-sheet"
        accessibilityViewIsModal
        style={[styles.sheet, { paddingBottom: bottom }]}
      >
        <View style={styles.header}>
          <AppText variant="bodyXLBold" accessibilityRole="header" style={styles.title}>
            {t('Ayarlar')}
          </AppText>
          <Pressable
            testID="settings-close"
            accessibilityRole="button"
            accessibilityLabel={t('Kapat')}
            hitSlop={12}
            onPress={close}
          >
            <X size={24} strokeWidth={1.75} color={colors.text} />
          </Pressable>
        </View>
        <ScrollView bounces={false} contentContainerStyle={styles.content}>
          <View accessibilityRole="radiogroup" style={styles.section}>
            <AppText variant="bodyMSemiBold" color="textMuted" accessibilityRole="header">
              {t('Görünüm')}
            </AppText>
            {getThemeOptions().map(({ key, title, description }) => (
              <RadioRow
                key={key}
                testID={`settings-theme-${key}`}
                title={title}
                description={description}
                selected={theme === key}
                onPress={() => setTheme(key)}
              />
            ))}
          </View>
          <View accessibilityRole="radiogroup" style={styles.section}>
            <AppText variant="bodyMSemiBold" color="textMuted" accessibilityRole="header">
              {t('Dil')}
            </AppText>
            {getLanguageOptions().map(({ key, title, description }) => (
              <RadioRow
                key={key}
                testID={`settings-language-${key}`}
                title={title}
                description={description}
                selected={language === key}
                onPress={() => setLanguage(key)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const useStyles = createStyles((colors) => ({
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  sheet: {
    maxHeight: '85%',
    paddingTop: spacing.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
  },
  title: { flex: 1 },
  content: { gap: spacing.xl, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  section: { gap: spacing.m },
}));
