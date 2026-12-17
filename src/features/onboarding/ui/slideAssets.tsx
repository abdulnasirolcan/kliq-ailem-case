import BellRing from 'lucide-react-native/icons/bell-ring';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Sliders from 'lucide-react-native/icons/sliders-vertical';
import type { LucideIcon } from 'lucide-react-native';
import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';

import Info from '@/shared/assets/illustrations/info.svg';
import OnboardingFamily from '@/shared/assets/illustrations/onboarding-family.svg';
import OnboardingTracking from '@/shared/assets/illustrations/onboarding-tracking.svg';

const illustrations: Record<string, FC<SvgProps>> = {
  onboarding_family_1: OnboardingFamily,
  onboarding_tracking_2: OnboardingTracking,
  onboarding_permissions_3: Info,
};

const icons: Record<string, LucideIcon> = {
  'shield-check': ShieldCheck,
  'bell-ring': BellRing,
  sliders: Sliders,
};

interface SlideIllustrationProps {
  name: string;
  width?: number;
  height?: number;
}

export function SlideIllustration({ name, ...size }: SlideIllustrationProps) {
  const Illustration = illustrations[name] ?? Info;
  return <Illustration {...size} />;
}

interface SlideIconProps {
  name: string;
  size: number;
  color: string;
}

export function SlideIcon({ name, ...props }: SlideIconProps) {
  const Icon = icons[name] ?? ShieldCheck;
  return <Icon strokeWidth={1.5} {...props} />;
}
