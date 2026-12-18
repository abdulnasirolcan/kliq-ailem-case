import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Appearance } from 'react-native';

import { ApiError } from '@/shared/api';
import { changeLanguage, getLanguage } from '@/shared/i18n';
import { formatDateTime } from '@/shared/lib';
import { renderWithNavigation } from '@/test/renderWithNavigation';

import { useSettings } from '../settingsStore';

const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

afterEach(async () => {
  useSettings.setState({ theme: 'system', language: 'system', isSheetOpen: false });
  await changeLanguage('tr');
  await AsyncStorage.clear();
  setColorScheme.mockClear();
});

const openSettings = async () => {
  await renderWithNavigation([{ name: 'Home' }]);
  await fireEvent.press(screen.getByTestId('open-settings'));
  expect(screen.getByTestId('settings-sheet')).toBeOnTheScreen();
};

const storedSettings = async () =>
  JSON.parse((await AsyncStorage.getItem('app-settings')) ?? '{}') as {
    state?: { theme: string; language: string };
  };

it('ana sayfadaki dişliden ayarları açar ve kapatır', async () => {
  await openSettings();
  expect(screen.getByText('Ayarlar')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('settings-close'));
  expect(screen.queryByTestId('settings-sheet')).not.toBeOnTheScreen();
});

it('dil seçilince arayüz hemen İngilizceye geçer ve seçim saklanır', async () => {
  await openSettings();
  await fireEvent.press(screen.getByTestId('settings-language-en'));

  expect(getLanguage()).toBe('en');
  expect(screen.getByText('Settings')).toBeOnTheScreen();
  expect(screen.getByText('Appearance')).toBeOnTheScreen();
  expect(ApiError.offline().message).toBe(
    'You are offline. Try again when your connection is back.',
  );
  expect(formatDateTime('2026-10-23T10:00:00+03:00')).toContain('October');
  await waitFor(async () => expect((await storedSettings()).state?.language).toBe('en'));

  await fireEvent.press(screen.getByTestId('settings-language-tr'));
  expect(screen.getByText('Ayarlar')).toBeOnTheScreen();
  expect(formatDateTime('2026-10-23T10:00:00+03:00')).toContain('Ekim');
});

it('tema seçimi uygulamanın renk şemasını değiştirir, sistem seçeneği geri bırakır', async () => {
  await openSettings();
  await fireEvent.press(screen.getByTestId('settings-theme-dark'));
  expect(setColorScheme).toHaveBeenLastCalledWith('dark');
  expect(screen.getByTestId('settings-theme-dark')).toBeChecked();

  await fireEvent.press(screen.getByTestId('settings-theme-light'));
  expect(setColorScheme).toHaveBeenLastCalledWith('light');

  await fireEvent.press(screen.getByTestId('settings-theme-system'));
  expect(setColorScheme).toHaveBeenLastCalledWith('unspecified');
  await waitFor(async () => expect((await storedSettings()).state?.theme).toBe('system'));
});

it('açılışta saklanan tema ve dili geri yükler', async () => {
  await AsyncStorage.setItem(
    'app-settings',
    JSON.stringify({ state: { theme: 'dark', language: 'en' }, version: 0 }),
  );

  await useSettings.persist.rehydrate();

  expect(useSettings.getState()).toMatchObject({ theme: 'dark', language: 'en' });
  expect(setColorScheme).toHaveBeenCalledWith('dark');
  expect(getLanguage()).toBe('en');
});
