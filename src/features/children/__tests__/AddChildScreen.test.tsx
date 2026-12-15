import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const addChild = async (childId: string) => {
  const result = await renderWithNavigation([
    { name: 'Home' },
    { name: 'Children' },
    { name: 'AddChild' },
  ]);
  await fireEvent.press(await screen.findByTestId(`select-${childId}`, {}, { timeout: 3000 }));
  await fireEvent.press(screen.getByTestId('submit-child'));
  return result;
};

const findText = (text: string) => screen.findByText(text, {}, { timeout: 3000 });

it('çocuk seçilmeden buton pasiftir', async () => {
  await renderWithNavigation([{ name: 'AddChild' }]);
  expect(screen.getByTestId('submit-child')).toBeDisabled();
});

it('istek sürerken ikinci gönderimi engeller', async () => {
  await addChild('chd_103');
  expect(screen.getByTestId('submit-child')).toBeDisabled();
  await findText('Çocuk Ekleme İşlemi Başarılı');
});

it('başarıdan sonra ekleme adımını yığından çıkarır', async () => {
  const { routeNames } = await addChild('chd_103');
  await findText('Çocuk Ekleme İşlemi Başarılı');
  await fireEvent.press(screen.getByText('Çocuklarıma Git'));

  await waitFor(() => expect(routeNames()).toEqual(['Home', 'Children']));
  expect(await screen.findByTestId('child-chd_103', {}, { timeout: 3000 })).toBeOnTheScreen();
});

it('izinleri düzenleye basılınca yeni çocuğun izinlerini açar', async () => {
  const { navigation, routeNames } = await addChild('chd_103');
  await findText('Çocuk Ekleme İşlemi Başarılı');
  await fireEvent.press(screen.getByText('İzinleri Düzenle'));

  await waitFor(() => expect(routeNames()).toEqual(['Home', 'Children', 'Permissions']));
  expect(navigation.getCurrentRoute()?.params).toEqual({ childId: 'chd_103' });
});

it.each([
  ['chd_104', 'Çocuk Ekleme İşlemi Başarısız', 'Vazgeç'],
  ['chd_105', 'Yaş Sınırı Nedeniyle Eklenemedi', 'Anladım'],
])('%s için hata modalını gösterir ve ekranda kalır', async (childId, title, closeLabel) => {
  const { routeNames } = await addChild(childId);
  await findText(title);
  await fireEvent.press(screen.getByText(closeLabel));

  await waitFor(() => expect(screen.queryByText(title)).toBeNull());
  expect(routeNames()).toEqual(['Home', 'Children', 'AddChild']);
});
