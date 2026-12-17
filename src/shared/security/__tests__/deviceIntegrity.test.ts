import Constants, { ExecutionEnvironment } from 'expo-constants';
import JailMonkey from 'jail-monkey';

import { checkDeviceIntegrity } from '../deviceIntegrity';

const jailMonkey = jest.mocked(JailMonkey);
const environment = Constants.executionEnvironment;

afterEach(() => {
  Object.assign(Constants, { executionEnvironment: environment });
  delete process.env.EXPO_PUBLIC_RELAX_DEVICE_SECURITY;
});

it('temiz cihazı güvenli sayar', () => {
  expect(checkDeviceIntegrity()).toBe('TRUSTED');
});

it('root/jailbreak ya da hook izi varsa cihazı riskli sayar', () => {
  jailMonkey.isJailBroken.mockReturnValueOnce(true);
  expect(checkDeviceIntegrity()).toBe('COMPROMISED');

  jailMonkey.hookDetected.mockReturnValueOnce(true);
  expect(checkDeviceIntegrity()).toBe('COMPROMISED');
});

it('kontrol çalışamazsa güvenli tarafta kalır', () => {
  jailMonkey.isJailBroken.mockImplementationOnce(() => {
    throw new Error('linking');
  });
  expect(checkDeviceIntegrity()).toBe('COMPROMISED');
});

it("Expo Go'da ve test derlemesinde kontrolü atlar", () => {
  jailMonkey.isJailBroken.mockClear();
  Object.assign(Constants, { executionEnvironment: ExecutionEnvironment.StoreClient });
  expect(checkDeviceIntegrity()).toBe('UNCHECKED');

  Object.assign(Constants, { executionEnvironment: environment });
  process.env.EXPO_PUBLIC_RELAX_DEVICE_SECURITY = '1';
  expect(checkDeviceIntegrity()).toBe('UNCHECKED');
  expect(jailMonkey.isJailBroken).not.toHaveBeenCalled();
});
