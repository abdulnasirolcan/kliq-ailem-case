import { useQueryClient } from '@tanstack/react-query';

import { childrenQuery } from '@/features/children';
import { transactionsQuery } from '@/features/transactions';
import { ensureNotificationPermission, showLocalNotification } from '@/shared/permissions';
import { showToast } from '@/shared/ui';

export function useApprovalReminder() {
  const queryClient = useQueryClient();

  return async () => {
    if (!(await ensureNotificationPermission())) return;
    try {
      const { registeredChildren } = await queryClient.fetchQuery(childrenQuery);
      const active = registeredChildren.filter(({ status }) => status === 'ACTIVE');
      const pending = await Promise.all(
        active.map(async ({ id, fullName }) => ({
          childId: id,
          childName: fullName,
          count: (await queryClient.fetchQuery(transactionsQuery(id))).summary.pendingApprovalCount,
        })),
      );
      const waiting = pending.filter(({ count }) => count > 0);
      const [first] = waiting;
      if (!first) {
        showToast({ type: 'INFO', title: 'Onay bekleyen işlem yok' });
        return;
      }
      await showLocalNotification({
        title: 'Onayınızı bekleyen işlemler var',
        body: waiting.map(({ childName, count }) => `${childName}: ${count} işlem`).join(', '),
        data: { childId: first.childId, childName: first.childName },
      });
    } catch {
      showToast({ type: 'ERROR', title: 'Bildirim gönderilemedi' });
    }
  };
}
