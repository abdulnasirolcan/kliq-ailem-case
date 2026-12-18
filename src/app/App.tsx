import { Urbanist_400Regular } from '@expo-google-fonts/urbanist/400Regular';
import { Urbanist_500Medium } from '@expo-google-fonts/urbanist/500Medium';
import { Urbanist_600SemiBold } from '@expo-google-fonts/urbanist/600SemiBold';
import { Urbanist_700Bold } from '@expo-google-fonts/urbanist/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { mockAdapter } from '@/mock-server';
import { apiClient, startNetworkSync } from '@/shared/api';
import { useLanguage } from '@/shared/i18n';
import { configureNotifications } from '@/shared/permissions';
import { checkDeviceIntegrity, enableScreenProtection, enableSslPinning } from '@/shared/security';
import { SettingsSheet, useSettingsHydrated } from '@/shared/settings';
import { ToastHost } from '@/shared/ui';

import { CompromisedDeviceScreen } from './CompromisedDeviceScreen';
import { ErrorBoundary } from './ErrorBoundary';
import { LaunchScreen } from './LaunchScreen';
import { RootNavigator } from './navigation/RootNavigator';
import { OfflineNotice } from './OfflineNotice';
import { queryClient } from './queryClient';
import { useRefetchOnForeground } from './useRefetchOnForeground';

apiClient.defaults.adapter = mockAdapter;
startNetworkSync();
configureNotifications();

void SplashScreen.preventAutoHideAsync();

const isDeviceCompromised = checkDeviceIntegrity() === 'COMPROMISED';
void enableScreenProtection();
void enableSslPinning();

export function App() {
  useRefetchOnForeground();
  const [fontsLoaded, fontError] = useFonts({
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
  });
  const isSettingsReady = useSettingsHydrated();
  const isReady = (fontsLoaded || fontError !== null) && isSettingsReady;
  const language = useLanguage();
  const renderedLanguage = useRef(language);
  const reduceMotion = useReducedMotion();
  const [isLaunchDone, setIsLaunchDone] = useState(false);
  const finishLaunch = useCallback(() => setIsLaunchDone(true), []);

  useEffect(() => {
    if (isReady && (reduceMotion || isDeviceCompromised)) void SplashScreen.hideAsync();
  }, [isReady, reduceMotion]);

  useEffect(() => {
    if (renderedLanguage.current === language) return;
    renderedLanguage.current = language;
    void queryClient.resetQueries();
  }, [language]);

  if (!isReady) return null;

  if (isDeviceCompromised) {
    return (
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <CompromisedDeviceScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="auto" />
        <ErrorBoundary key={language} onReset={() => queryClient.clear()}>
          <RootNavigator />
        </ErrorBoundary>
        <OfflineNotice />
        <ToastHost />
        <SettingsSheet />
        {!reduceMotion && !isLaunchDone && <LaunchScreen onFinish={finishLaunch} />}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
