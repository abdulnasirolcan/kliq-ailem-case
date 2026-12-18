import type { Transaction, TransactionStatus } from './types';
import { t } from '@/shared/i18n';

const getChannelLabels = (): Record<string, string> => ({
  ATM_QR: t('ATM (QR)'),
  E_COMMERCE: t('İnternet Alışverişi'),
  FAST_TRANSFER: 'FAST',
  INTERNAL_TRANSFER: t('Hesaplar Arası Transfer'),
  MOBILE_APP: t('Mobil Uygulama'),
  POS_CHIP: t('POS (Çipli)'),
  POS_CONTACTLESS: t('POS (Temassız)'),
});

export const getChannelLabel = (channel: string) => getChannelLabels()[channel] ?? channel;

export const getTypeLabel = ({ type, channel }: Pick<Transaction, 'type' | 'channel'>) => {
  if (type === 'INCOME') return t('Gelen Transfer');
  return channel.endsWith('_TRANSFER') ? t('Giden Transfer') : t('Harcama');
};

export const getStatusLabel = (status: TransactionStatus): string =>
  ({
    COMPLETED: t('Tamamlandı'),
    PENDING_APPROVAL: t('Onay Bekliyor'),
    REJECTED: t('Reddedildi'),
  })[status];
