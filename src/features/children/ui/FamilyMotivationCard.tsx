import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import controlImage from '@/shared/assets/illustrations/motivation-control.png';
import journeyImage from '@/shared/assets/illustrations/motivation-journey.png';
import { createStyles, radius, useColors } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';
import { t } from '@/shared/i18n';

const ICON_PATHS = {
  family: [
    'M18 7.16C17.94 7.15 17.87 7.15 17.81 7.16C16.43 7.11 15.33 5.98 15.33 4.58C15.33 3.15 16.48 2 17.91 2C19.34 2 20.49 3.16 20.49 4.58C20.48 5.98 19.38 7.11 18 7.16Z',
    'M16.97 14.44C18.34 14.67 19.85 14.43 20.91 13.72C22.32 12.78 22.32 11.24 20.91 10.3C19.84 9.59 18.31 9.35 16.94 9.59',
    'M5.97 7.16C6.03 7.15 6.1 7.15 6.16 7.16C7.54 7.11 8.64 5.98 8.64 4.58C8.64 3.15 7.49 2 6.06 2C4.63 2 3.48 3.16 3.48 4.58C3.49 5.98 4.59 7.11 5.97 7.16Z',
    'M7 14.44C5.63 14.67 4.12 14.43 3.06 13.72C1.65 12.78 1.65 11.24 3.06 10.3C4.13 9.59 5.66 9.35 7.03 9.59',
    'M12 14.63C11.94 14.62 11.87 14.62 11.81 14.63C10.43 14.58 9.33 13.45 9.33 12.05C9.33 10.62 10.48 9.47 11.91 9.47C13.34 9.47 14.49 10.63 14.49 12.05C14.48 13.45 13.38 14.59 12 14.63Z',
    'M9.09 17.78C7.68 18.72 7.68 20.26 9.09 21.2C10.69 22.27 13.31 22.27 14.91 21.2C16.32 20.26 16.32 18.72 14.91 17.78C13.32 16.72 10.69 16.72 9.09 17.78Z',
  ],
  shield: [
    'M10.49 2.23L5.5 4.11C4.35 4.54 3.41 5.9 3.41 7.12V14.55C3.41 15.73 4.19 17.28 5.13 17.98L9.43 21.19C10.84 22.25 13.16 22.25 14.57 21.19L18.87 17.98C19.81 17.28 20.59 15.73 20.59 14.55V7.12C20.59 5.89 19.65 4.53 18.5 4.1L13.51 2.23C12.66 1.92 11.34 1.92 10.49 2.23Z',
    'M9.05 11.87L10.66 13.48L14.96 9.18',
  ],
} as const;

const getTabs = () =>
  [
    {
      key: 'journey',
      icon: 'family',
      image: journeyImage,
      title: t('Çocuğunun Kliq Yolculuğu Başlasın'),
      description: t(
        'Harçlığını yönetmeyi, para biriktirmeyi ve sorumlu harcama yapabilmeyi güvenli şekilde öğrenmesine yardımcı ol.',
      ),
    },
    {
      key: 'control',
      icon: 'shield',
      image: controlImage,
      title: t('Kontrol Sende, Deneyim Çocuğunda'),
      description: t(
        'Çocuğun harcama yaparken sen de hesabını kolayca yönet ve güvenle harcama yapabildiğini takip et.',
      ),
    },
  ] as const;

function TabIcon({ name, color }: { name: keyof typeof ICON_PATHS; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      {ICON_PATHS[name].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

export function FamilyMotivationCard() {
  const styles = useStyles();
  const colors = useColors();
  const [activeKey, setActiveKey] = useState<ReturnType<typeof getTabs>[number]['key']>('journey');
  const tabs = getTabs();
  const active = tabs.find(({ key }) => key === activeKey) ?? tabs[0];

  return (
    <Card style={styles.card} testID="family-motivation">
      <Image source={active.image} style={styles.image} accessibilityIgnoresInvertColors />
      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map((tab) => {
          const isActive = tab.key === activeKey;
          return (
            <Pressable
              key={tab.key}
              testID={`motivation-tab-${tab.key}`}
              accessibilityRole="tab"
              accessibilityLabel={tab.title}
              accessibilityState={{ selected: isActive }}
              onPress={() => setActiveKey(tab.key)}
              style={[styles.tab, isActive && styles.tabActive]}
            >
              <TabIcon name={tab.icon} color={isActive ? colors.surface : colors.text} />
            </Pressable>
          );
        })}
      </View>
      <AppText variant="bodyLBold" style={styles.title}>
        {active.title}
      </AppText>
      <AppText variant="bodyMRegular" style={styles.description}>
        {active.description}
      </AppText>
    </Card>
  );
}

const useStyles = createStyles((colors) => ({
  card: { paddingTop: 22, paddingBottom: 23, paddingHorizontal: 12 },
  image: { width: 201, height: 201, alignSelf: 'center' },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 32 },
  tab: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.text,
  },
  tabActive: { backgroundColor: colors.text },
  title: { marginTop: 32 },
  description: { marginTop: 11, paddingRight: 12 },
}));
