import * as Haptics from 'expo-haptics';

const run = (feedback: () => Promise<void>) => {
  try {
    void feedback().catch(() => undefined);
  } catch {
    return;
  }
};

export const haptics = {
  selection: () => run(() => Haptics.selectionAsync()),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
