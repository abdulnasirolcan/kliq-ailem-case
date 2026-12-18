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

import type { HomeAction } from './homeActions';
import { t } from '@/shared/i18n';

export interface MenuItem extends HomeAction {
  icon: FC<SvgProps>;
  iconBackground?: string;
  isNew?: boolean;
}

export const getMenuItems = (): MenuItem[] => [
  {
    key: 'western-union',
    title: t('Western Union'),
    icon: WesternUnion,
    iconBackground: '#FDDB00',
    isNew: true,
  },
  {
    key: 'fast',
    title: t('FAST İşlemleri'),
    icon: Fast,
    iconBackground: '#222B45',
    isNew: true,
  },
  { key: 'family', title: t('Kliq Ailem'), icon: Family, isNew: true },
  { key: 'qr', title: t('QR İşlemleri'), icon: Scan },
  { key: 'top-up', title: t('Para Yükle'), icon: Plus },
  { key: 'send', title: t('Para Gönder'), icon: ArrowUp },
  { key: 'request', title: t('Para İste'), icon: ArrowDown },
  { key: 'pay', title: t('Ödeme Yap'), icon: Minus },
  { key: 'faq', title: t('Sıkça Sorulan Sorular'), icon: Faq },
  { key: 'support', title: t('Bize Ulaşın'), icon: Support },
];
