import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { scanFromURLAsync } from 'expo-camera';
import { launchImageLibraryAsync } from 'expo-image-picker';

import { renderWithNavigation } from '@/test/renderWithNavigation';

import { readTransferQr } from '../model/readTransferQr';

it('QR metninden IBAN’ı ve varsa alıcı adını çıkarır', () => {
  expect(readTransferQr('Ad Soyad: Ayşe Kaya\nIBAN: TR18 0006 2001 1900 0006 6723 15')).toEqual({
    iban: 'TR180006200119000006672315',
    name: 'Ayşe Kaya',
  });
  expect(readTransferQr('TR180006200119000006672315')).toEqual({
    iban: 'TR180006200119000006672315',
  });
  expect(readTransferQr('https://kliq.com')).toBeNull();
});

it('galeriden seçilen QR görselindeki IBAN ve adı FAST formuna doldurur', async () => {
  jest.mocked(launchImageLibraryAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [{ uri: 'file:///qr.png', width: 300, height: 300 }],
  });
  jest.mocked(scanFromURLAsync).mockResolvedValueOnce([
    {
      type: 'qr',
      data: 'Ayşe Kaya|TR180006200119000006672315',
      raw: '',
      cornerPoints: [],
      bounds: { origin: { x: 0, y: 0 }, size: { width: 0, height: 0 } },
    },
  ]);
  const { navigation } = await renderWithNavigation([{ name: 'Home' }, { name: 'Transfer' }]);

  await fireEvent.press(await screen.findByTestId('scan-qr'));
  expect(await screen.findByText('Kamera izni gerekli')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('scan-gallery'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Transfer'));
  expect(await screen.findByDisplayValue('18 0006 2001 1900 0006 6723 15')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Ayşe Kaya')).toBeOnTheScreen();
  expect(scanFromURLAsync).toHaveBeenCalledWith('file:///qr.png', ['qr']);
});
