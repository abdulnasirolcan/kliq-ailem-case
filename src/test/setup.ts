import { resetDb } from '@/mock-server/db';
import { mockAdapter } from '@/mock-server';
import { apiClient } from '@/shared/api';
import { hideToast } from '@/shared/ui';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

apiClient.defaults.adapter = mockAdapter;

beforeEach(() => {
  resetDb();
  hideToast();
});
