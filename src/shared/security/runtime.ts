import Constants, { ExecutionEnvironment } from 'expo-constants';
import { isDevice } from 'expo-device';

export const isExpoGo = () => Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const isSecurityRelaxed = () => process.env.EXPO_PUBLIC_RELAX_DEVICE_SECURITY === '1';

export const isDevelopmentSimulator = () => __DEV__ && !isDevice;
