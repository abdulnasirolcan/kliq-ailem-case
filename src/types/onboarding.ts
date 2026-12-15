export interface OnboardingSlide {
  id: string;
  step: number;
  badgeText: string;
  title: string;
  description: string;
  illustrationKey: string;
  highlightBox: { icon: string; text: string };
  ctaText: string;
}

export interface OnboardingData {
  slides: OnboardingSlide[];
}
