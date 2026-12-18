import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

import { createReceiptHtml } from './receiptHtml';
import type { Receipt } from './types';

import { t } from '@/shared/i18n';

export const shareReceipt = async (receipt: Receipt): Promise<void> => {
  const { base64 } = await printToFileAsync({ html: createReceiptHtml(receipt), base64: true });
  if (!base64) throw new Error('PDF içeriği oluşturulamadı.');
  const file = new File(Paths.cache, `Kliq-Dekont-${receipt.receiptNo}.pdf`);
  file.create({ overwrite: true });
  file.write(base64, { encoding: 'base64' });
  await shareAsync(file.uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: t('Dekont {{number}}', { number: receipt.receiptNo }),
  });
};
