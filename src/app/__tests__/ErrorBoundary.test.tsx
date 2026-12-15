import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ErrorBoundary } from '../ErrorBoundary';

it('render hatasında çıkış yolu gösterir ve sıfırlanınca devam eder', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  let shouldFail = true;
  const Screen = () => {
    if (shouldFail) throw new Error('render');
    return <Text>içerik</Text>;
  };
  const onReset = jest.fn(() => {
    shouldFail = false;
  });

  await render(
    <ErrorBoundary onReset={onReset}>
      <Screen />
    </ErrorBoundary>,
  );
  expect(screen.getByText('Beklenmeyen bir sorun oluştu')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('restart'));
  expect(onReset).toHaveBeenCalledTimes(1);
  expect(screen.getByText('içerik')).toBeOnTheScreen();
});
