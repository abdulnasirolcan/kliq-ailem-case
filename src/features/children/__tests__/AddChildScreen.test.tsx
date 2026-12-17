import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { apiClient } from '@/shared/api';
import { renderWithNavigation } from '@/test/renderWithNavigation';

const addChild = async (childId: string) => {
  const result = await renderWithNavigation([
    { name: 'Home' },
    { name: 'Children' },
    { name: 'AddChild' },
  ]);
  await fireEvent.press(await screen.findByTestId(`select-${childId}`));
  await fireEvent.press(screen.getByTestId('continue-child'));
  await fireEvent.changeText(await screen.findByTestId('phone'), '0532 123 45 67');
  await fireEvent.press(screen.getByTestId('contract'));
  await fireEvent.press(screen.getByTestId('submit-child'));
  return result;
};

const findText = (text: string) => screen.findByText(text);

it('çocuk seçilmeden buton pasiftir', async () => {
  await renderWithNavigation([{ name: 'AddChild' }]);
  expect(screen.getByTestId('continue-child')).toBeDisabled();
});

it('davet için geçerli telefon ve sözleşme onayı ister', async () => {
  await renderWithNavigation([{ name: 'InviteChild', params: { childId: 'chd_103' } }]);
  const phone = await screen.findByTestId('phone');
  await fireEvent.press(screen.getByTestId('contract'));
  await fireEvent.changeText(phone, '0212 123 45 67');
  await fireEvent(phone, 'blur');
  expect(screen.getByText(/cep telefonu numarası girin/)).toBeOnTheScreen();
  expect(screen.getByTestId('submit-child')).toBeDisabled();

  await fireEvent.changeText(phone, '532 123 45 67');
  expect(screen.getByTestId('submit-child')).toBeEnabled();
});

it('istek sürerken ikinci gönderimi engeller', async () => {
  await addChild('chd_103');
  await waitFor(() => expect(screen.getByTestId('submit-child')).toBeDisabled());
  await findText('Çocuk Ekleme İşlemi Başarılı');
});

it('başarıdan sonra ekleme adımını yığından çıkarır', async () => {
  const { routeNames } = await addChild('chd_103');
  await findText('Çocuk Ekleme İşlemi Başarılı');
  await fireEvent.press(screen.getByText('Çocuklarıma Git'));

  await waitFor(() => expect(routeNames()).toEqual(['Home', 'Children']));
  expect(await screen.findByTestId('child-chd_103')).toBeOnTheScreen();
});

it('izinleri düzenleye basılınca yeni çocuğun izinlerini açar', async () => {
  const { navigation, routeNames } = await addChild('chd_103');
  await findText('Çocuk Ekleme İşlemi Başarılı');
  await fireEvent.press(screen.getByText('İzinleri Düzenle'));

  await waitFor(() => expect(routeNames()).toEqual(['Home', 'Children', 'Permissions']));
  expect(navigation.getCurrentRoute()?.params).toEqual({
    childId: 'chd_103',
    childName: 'Kerem Yılmaz',
  });
});

it.each([
  ['chd_104', 'Çocuk Ekleme İşlemi Başarısız', 'Vazgeç'],
  ['chd_105', 'Yaş Sınırı Nedeniyle Eklenemedi', 'Anladım'],
])('%s için hata modalını gösterir ve ekranda kalır', async (childId, title, closeLabel) => {
  const { routeNames } = await addChild(childId);
  await findText(title);
  await fireEvent.press(screen.getByText(closeLabel));

  await waitFor(() => expect(screen.queryByText(title)).toBeNull());
  expect(routeNames()).toEqual(['Home', 'Children', 'AddChild', 'InviteChild']);
});

it('tekrar denemede bağlantı koparsa pencereyi kapatıp hatayı gösterir', async () => {
  await addChild('chd_104');
  await findText('Çocuk Ekleme İşlemi Başarısız');
  const post = jest.spyOn(apiClient, 'post').mockRejectedValue(new Error('network'));
  await fireEvent.press(screen.getByText('Tekrar Dene'));

  expect(await findText('Çocuk eklenemedi')).toBeOnTheScreen();
  expect(screen.queryByText('Çocuk Ekleme İşlemi Başarısız')).toBeNull();
  expect(post).toHaveBeenCalledTimes(3);
  post.mockRestore();
});

it('sözleşme okunup dönülünce formdaki bilgiler korunur', async () => {
  await renderWithNavigation([
    { name: 'AddChild' },
    { name: 'InviteChild', params: { childId: 'chd_103' } },
  ]);
  await fireEvent.changeText(await screen.findByTestId('phone'), '532 123 45 67');
  await fireEvent.press(screen.getByTestId('open-contract'));
  expect(await screen.findByText('2. Velinin yetkileri')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('back'));
  expect(await screen.findByTestId('phone')).toHaveDisplayValue('(532) 123 45 67');
});
