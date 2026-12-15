import { configure } from '@testing-library/react-native';

import { resetDb } from '@/mock-server/db';
import { mockAdapter } from '@/mock-server';
import { apiClient } from '@/shared/api';
import { hideToast } from '@/shared/ui';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

configure({ asyncUtilTimeout: 10_000 });
jest.setTimeout(30_000);

apiClient.defaults.adapter = mockAdapter;

beforeEach(() => {
  jest.spyOn(Math, 'random').mockReturnValue(0);
  resetDb();
  hideToast();
});
