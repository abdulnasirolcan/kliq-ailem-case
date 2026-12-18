import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import House from 'lucide-react-native/icons/house';
import { Pressable } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { useColors } from '@/shared/theme';
import { t } from '@/shared/i18n';

export function HomeButton() {
  const colors = useColors();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Pressable
      testID="go-home"
      accessibilityRole="button"
      accessibilityLabel={t('Ana sayfaya dön')}
      hitSlop={12}
      onPress={() => navigation.popTo('Home')}
    >
      <House size={24} strokeWidth={1.5} color={colors.text} />
    </Pressable>
  );
}
