import { markMockDataLoaded, onMockDataReload } from '../dataReload';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('veri yeniden yüklenince dinleyicilere haber verir, ilk yüklemede vermez', () => {
  const listener = jest.fn();
  const stop = onMockDataReload(listener);

  markMockDataLoaded();
  jest.runAllTimers();
  expect(listener).toHaveBeenCalledTimes(1);

  stop();
  markMockDataLoaded();
  jest.runAllTimers();
  expect(listener).toHaveBeenCalledTimes(1);
});
