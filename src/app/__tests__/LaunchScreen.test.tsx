import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LaunchScreen } from '../LaunchScreen';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const logo = () => screen.getByTestId('launch-logo', { includeHiddenElements: true });

test('logo yüklenince animasyonu başlatır ve bitince katmanı kapatır', async () => {
  const onFinish = jest.fn();
  await render(<LaunchScreen onFinish={onFinish} />);

  await fireEvent(logo(), 'loadEnd');
  await act(() => jest.advanceTimersByTime(1000));
  expect(onFinish).not.toHaveBeenCalled();
  await act(() => jest.advanceTimersByTime(200));
  expect(onFinish).toHaveBeenCalledTimes(1);
});

test('logo yüklenmese de açılış takılı kalmaz', async () => {
  const onFinish = jest.fn();
  await render(<LaunchScreen onFinish={onFinish} />);

  await act(() => jest.advanceTimersByTime(1700));
  expect(onFinish).toHaveBeenCalledTimes(1);
});

test('dokunuşları engellemez ve ekran okuyucudan gizlidir', async () => {
  await render(<LaunchScreen onFinish={jest.fn()} />);

  const overlay = screen.getByTestId('launch-screen', { includeHiddenElements: true });
  expect(overlay.props.pointerEvents).toBe('none');
  expect(screen.queryByText('Kliq Ailem')).toBeNull();
});
