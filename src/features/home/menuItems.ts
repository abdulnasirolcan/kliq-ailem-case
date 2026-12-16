import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';

import ArrowDown from '@/shared/assets/icons/arrow-down.svg';
import ArrowUp from '@/shared/assets/icons/arrow-up.svg';
import Family from '@/shared/assets/icons/family.svg';
import Fast from '@/shared/assets/icons/fast.svg';
import Faq from '@/shared/assets/icons/faq.svg';
import Minus from '@/shared/assets/icons/minus.svg';
import Plus from '@/shared/assets/icons/plus.svg';
import Scan from '@/shared/assets/icons/scan.svg';
import Support from '@/shared/assets/icons/support.svg';
import WesternUnion from '@/shared/assets/icons/western-union.svg';

export interface MenuItem {
  key: string;
  title: string;
  icon: FC<SvgProps>;
  iconBackground?: string;
  isNew?: boolean;
}

export const FAMILY_MENU_KEY = 'family';
export const SEND_MENU_KEY = 'send';

export const menuItems: MenuItem[] = [
  {
    key: 'western-union',
    title: 'Western Union',
    icon: WesternUnion,
    iconBackground: '#FDDB00',
    isNew: true,
  },
  {
    key: 'fast',
    title: 'FAST İşlemleri',
    icon: Fast,
    iconBackground: '#222B45',
    isNew: true,
  },
  { key: FAMILY_MENU_KEY, title: 'Kliq Ailem', icon: Family, isNew: true },
  { key: 'qr', title: 'QR İşlemleri', icon: Scan },
  { key: 'top-up', title: 'Para Yükle', icon: Plus },
  { key: SEND_MENU_KEY, title: 'Para Gönder', icon: ArrowUp },
  { key: 'request', title: 'Para İste', icon: ArrowDown },
  { key: 'pay', title: 'Ödeme Yap', icon: Minus },
  { key: 'faq', title: 'Sıkça Sorulan Sorular', icon: Faq },
  { key: 'support', title: 'Bize Ulaşın', icon: Support },
];
