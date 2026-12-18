import Banknote from 'lucide-react-native/icons/banknote';
import BookOpen from 'lucide-react-native/icons/book-open';
import Bus from 'lucide-react-native/icons/bus';
import Gamepad from 'lucide-react-native/icons/gamepad';
import ShoppingBag from 'lucide-react-native/icons/shopping-bag';
import Utensils from 'lucide-react-native/icons/utensils';
import { StyleSheet, View } from 'react-native';

import CardIcon from '@/shared/assets/icons/card.svg';
import GarantiBbva from '@/shared/assets/icons/garanti-bbva.svg';
import Inbound from '@/shared/assets/icons/inbound.svg';
import Outbound from '@/shared/assets/icons/outbound.svg';
import { type Palette, useColors } from '@/shared/theme';

const icons = {
  banknote: Banknote,
  'book-open': BookOpen,
  bus: Bus,
  gamepad: Gamepad,
  'shopping-bag': ShoppingBag,
  utensils: Utensils,
};

function renderIcon(name: string, colors: Palette) {
  if (name === 'garanti-bbva') return <GarantiBbva width={48} height={48} />;
  if (name === 'arrow-down-left') return <Inbound color={colors.text} />;
  if (name === 'arrow-up-right') return <Outbound color={colors.text} />;
  if (!(name in icons)) return <CardIcon color={colors.text} />;
  const Icon = icons[name as keyof typeof icons];
  return <Icon size={24} strokeWidth={1.5} color={colors.text} />;
}

interface TransactionIconProps {
  name: string;
  background?: 'iconBackground' | 'surface';
}

export function TransactionIcon({ name, background = 'iconBackground' }: TransactionIconProps) {
  const colors = useColors();
  return (
    <View style={[styles.circle, { backgroundColor: colors[background] }]}>
      {renderIcon(name, colors)}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
});
