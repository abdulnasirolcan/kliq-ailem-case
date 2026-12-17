import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from 'expo-local-authentication';

import { confirmIdentity, runWithIdentity } from '../confirmIdentity';

const enrolledLevel = jest.mocked(getEnrolledLevelAsync);
const authenticate = jest.mocked(authenticateAsync);
const device = jest.requireMock<{ isDevice: boolean }>('expo-device');

it('cihazda kilit yoksa doğrulama istemeden devam eder', async () => {
  await expect(confirmIdentity('Onayla')).resolves.toBe('CONFIRMED');
  expect(authenticate).not.toHaveBeenCalled();
});

it('biyometrik doğrulamanın sonucunu döner', async () => {
  enrolledLevel.mockResolvedValue(SecurityLevel.BIOMETRIC_STRONG);

  authenticate.mockResolvedValueOnce({ success: true });
  await expect(confirmIdentity('Onayla')).resolves.toBe('CONFIRMED');
  expect(authenticate).toHaveBeenLastCalledWith(
    expect.objectContaining({ promptMessage: 'Onayla', disableDeviceFallback: false }),
  );

  authenticate.mockResolvedValueOnce({ success: false, error: 'user_cancel' });
  await expect(confirmIdentity('Onayla')).resolves.toBe('CANCELLED');

  authenticate.mockResolvedValueOnce({ success: false, error: 'lockout' });
  await expect(confirmIdentity('Onayla')).resolves.toBe('FAILED');
});

it('doğrulanmayan işlemi çalıştırmaz', async () => {
  enrolledLevel.mockResolvedValue(SecurityLevel.SECRET);
  const action = jest.fn();

  authenticate.mockResolvedValueOnce({ success: false, error: 'authentication_failed' });
  await runWithIdentity('Onayla', action);
  expect(action).not.toHaveBeenCalled();

  authenticate.mockResolvedValueOnce({ success: true });
  await runWithIdentity('Onayla', action);
  expect(action).toHaveBeenCalledTimes(1);
});

it('geliştirme modunda simülatörde doğrulama istemez', async () => {
  enrolledLevel.mockResolvedValue(SecurityLevel.SECRET);
  authenticate.mockClear();
  device.isDevice = false;

  await expect(confirmIdentity('Onayla')).resolves.toBe('CONFIRMED');
  expect(authenticate).not.toHaveBeenCalled();
  device.isDevice = true;
});
