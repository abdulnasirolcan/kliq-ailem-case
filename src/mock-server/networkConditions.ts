export type NetworkProfile = 'normal' | 'slow' | 'flaky';

interface ProfileSettings {
  minDelayMs: number;
  maxDelayMs: number;
  requestLossRate: number;
  responseLossRate: number;
}

const profiles: Record<NetworkProfile, ProfileSettings> = {
  normal: { minDelayMs: 400, maxDelayMs: 800, requestLossRate: 0, responseLossRate: 0 },
  slow: { minDelayMs: 2_500, maxDelayMs: 12_000, requestLossRate: 0, responseLossRate: 0 },
  flaky: { minDelayMs: 600, maxDelayMs: 2_500, requestLossRate: 0.25, responseLossRate: 0.2 },
};

const isProfile = (value: string | undefined): value is NetworkProfile =>
  value === 'normal' || value === 'slow' || value === 'flaky';

export function getNetworkSettings(
  profile = process.env.EXPO_PUBLIC_MOCK_NETWORK,
): ProfileSettings {
  return profiles[isProfile(profile) ? profile : 'normal'];
}
