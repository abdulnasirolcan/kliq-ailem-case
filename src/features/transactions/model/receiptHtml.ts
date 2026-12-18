import { getLanguage, t } from '@/shared/i18n';
import { lightColors as colors } from '@/shared/theme';

import { getReceiptRows } from './receiptRows';
import type { Receipt } from './types';

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => entities[char] ?? char);

export const createReceiptHtml = (receipt: Receipt): string => {
  const rows = getReceiptRows(receipt)
    .map(([label, value]) => `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${getLanguage()}">
<head>
<meta charset="utf-8" />
<style>
@page { margin: 0; }
body { margin: 0; padding: 48px; font-family: -apple-system, Roboto, sans-serif; color: ${colors.text}; }
h1 { margin: 0 0 4px; font-size: 24px; }
p { margin: 0 0 24px; color: ${colors.textMuted}; font-size: 12px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
td { padding: 10px 0; border-bottom: 1px solid ${colors.disabled}; }
td:last-child { text-align: right; font-weight: 600; }
.total td { border-bottom: 0; padding-top: 20px; font-size: 20px; font-weight: 700; }
</style>
</head>
<body>
<h1>Kliq</h1>
<p>${t('İşlem Dekontu')}</p>
<table>${rows}<tr class="total"><td>${escapeHtml(t('Toplam'))}</td><td>${escapeHtml(receipt.formattedTotal)}</td></tr></table>
</body>
</html>`;
};
