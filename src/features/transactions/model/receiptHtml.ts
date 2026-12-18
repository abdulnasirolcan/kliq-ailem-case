import { getDateLocale, getLanguage, t } from '@/shared/i18n';
import { formatAmountInWords, formatIban, formatShortDateTime } from '@/shared/lib';
import { lightColors as colors } from '@/shared/theme';

import { getChannelLabel, getTypeLabel } from './labels';
import type { Receipt } from './types';

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => entities[char] ?? char);

const upper = (text: string) => text.toLocaleUpperCase(getDateLocale());

const logo = `<svg width="44" height="44" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="7.33" fill="${colors.primaryGlow}"/><path d="M10.8175 10.7714L9.75735 9.63557L8.69721 8.49969L10.8112 6.23444C10.926 6.11282 10.9874 5.95159 10.9912 5.7882C10.9948 5.66163 10.9638 5.53382 10.8965 5.4221C10.7319 5.15782 10.4542 5 10.1531 5H5.8822C5.3958 5 5 5.41096 5 5.916V11.084C5 11.589 5.3958 12 5.8822 12H10.1531C10.4879 12 10.7898 11.8069 10.9415 11.4959L10.943 11.4925C11.052 11.2573 11.0017 10.9676 10.8175 10.7718V10.7714ZM5.35735 5.91879C5.35735 5.61861 5.59281 5.37414 5.88191 5.37414H10.1529C10.332 5.37414 10.4974 5.46852 10.5945 5.62449C10.6229 5.67153 10.636 5.72538 10.6345 5.77922C10.6321 5.84947 10.605 5.9191 10.5549 5.97232L8.40752 8.27347C7.54975 7.85942 5.63304 6.78683 5.35735 5.9519V5.91879ZM10.6214 11.3297C10.5308 11.5141 10.3513 11.6283 10.1529 11.6283H5.88191C5.59281 11.6283 5.35735 11.3839 5.35735 11.0837V6.63488C5.66881 7.00407 6.16683 7.40358 6.84726 7.8294C7.53455 8.25924 8.17862 8.57272 8.33807 8.64854L10.5609 11.0302L10.5615 11.0308C10.6273 11.1007 10.6711 11.2202 10.6214 11.3294V11.3297Z" fill="${colors.brand}"/><path d="M9.49418 8.49629L10.8234 9.89505V7.10062L10.1588 7.8L9.49418 8.49629Z" fill="${colors.brand}"/></svg>`;

type Line = readonly [label: string, value: string | undefined] | null;

const lines = (items: Line[]) =>
  `<table>${items
    .map((item) =>
      item
        ? item[1]
          ? `<tr><td class="label">${escapeHtml(upper(item[0]))}</td><td>: ${escapeHtml(item[1])}</td></tr>`
          : ''
        : '<tr><td class="gap" colspan="2"></td></tr>',
    )
    .join('')}</table>`;

const iban = (value: string | null) => (value ? formatIban(value) : '-');

export const createReceiptHtml = (receipt: Receipt, issuedAt: Date = new Date()): string => {
  const { holder } = receipt;
  const sign = receipt.type === 'INCOME' ? '+' : '-';

  return `<!DOCTYPE html>
<html lang="${getLanguage()}">
<head>
<meta charset="utf-8" />
<style>
@page { margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; padding: 40px 40px 32px; color: ${colors.text}; font-family: 'Courier New', Courier, monospace; font-size: 12.5px; }
.top { display: flex; align-items: center; gap: 28px; }
.brand { display: flex; align-items: center; gap: 10px; width: 160px; font-family: -apple-system, Roboto, sans-serif; font-size: 30px; font-weight: 800; color: ${colors.brand}; }
.banner { flex: 1; display: flex; justify-content: space-between; align-items: center; padding: 18px 24px; border-radius: 10px; background: ${colors.primary}; color: ${colors.onPrimary}; font-family: -apple-system, Roboto, sans-serif; }
.banner .title { font-size: 24px; font-weight: 800; }
.banner .meta { text-align: right; font-size: 10.5px; line-height: 1.5; }
.banner .meta b { font-size: 14px; }
.heading { margin: 22px 0 18px; text-align: center; font-size: 14px; }
.row { display: flex; gap: 16px; margin-top: 16px; }
.box { flex: 1; padding: 18px; border: 1px solid ${colors.success}; border-radius: 18px; }
.tall { min-height: 220px; }
.tall:first-child { flex: 1.35; }
.tall td { white-space: nowrap; }
.detail { min-height: 360px; display: flex; flex-direction: column; justify-content: space-between; }
.slim { padding: 12px 18px; border-radius: 12px; }
table { border-collapse: collapse; }
td { padding: 2.5px 0; vertical-align: top; }
td.label { padding-right: 10px; white-space: nowrap; }
td.gap { height: 14px; }
.addressee div { padding: 2.5px 0; }
.total { display: flex; justify-content: space-between; font-weight: 700; }
.note { margin-top: 28px; font-family: -apple-system, Roboto, sans-serif; font-size: 10px; color: ${colors.textMuted}; display: flex; justify-content: space-between; }
</style>
</head>
<body>
<div class="top">
<div class="brand">${logo}Kliq</div>
<div class="banner">
<div class="title">${escapeHtml(t('Dekont'))}</div>
<div class="meta"><b>Kliq Ailem</b><br/>${escapeHtml(t('Dekont No'))}: ${escapeHtml(receipt.receiptNo)}<br/>${escapeHtml(t('Düzenlenme Tarihi'))}: ${escapeHtml(formatShortDateTime(issuedAt))}</div>
</div>
</div>
<div class="heading">${escapeHtml(upper(`${getChannelLabel(receipt.channel)} / ${getTypeLabel(receipt)}`))}</div>
<div class="row">
<div class="box tall">${lines([
    [t('Şube Adı'), holder.branchName],
    [t('Müşteri No'), holder.customerNo],
    [t('Hesap Numarası'), holder.accountNumber],
    [t('İşlem Tarihi'), receipt.formattedDate],
    [t('TC Kimlik No'), holder.maskedIdentityNumber],
    [t('İşlem Yeri'), t('Mobil')],
    null,
    [t('Düzenlenme Tarihi'), formatShortDateTime(issuedAt)],
    ['IBAN', iban(holder.iban)],
  ])}</div>
<div class="box tall addressee"><div>${escapeHtml(upper(t('Sayın')))}</div><div>${escapeHtml(upper(holder.name))}</div></div>
</div>
<div class="row">
<div class="box detail">${lines([
    [t('İşlem No'), receipt.transactionId],
    [t('Kategori'), receipt.category],
    [t('Kanal'), getChannelLabel(receipt.channel)],
    null,
    [t('Gönderen'), upper(receipt.sender.name)],
    [t('Gönderen IBAN'), iban(receipt.sender.iban)],
    [t('Alıcı'), upper(receipt.receiver.name)],
    [t('Alıcı IBAN'), iban(receipt.receiver.iban)],
    null,
    [t('Tutar'), receipt.formattedAmount],
    [t('İşlem Ücreti'), receipt.formattedFee],
  ])}<div>${escapeHtml(upper(t('Yalnız')))} ${escapeHtml(formatAmountInWords(receipt.amount, receipt.currency))}.</div></div>
</div>
<div class="row">
<div class="box slim">${escapeHtml(upper(t('Dekont No')))} : ${escapeHtml(receipt.receiptNo)}</div>
<div class="box slim total"><span>${escapeHtml(upper(t('Toplam')))} :</span><span>${sign} ${escapeHtml(receipt.formattedTotal)}</span></div>
</div>
<div class="note"><span>${escapeHtml(t('Bu belge Kliq Ailem uygulamasında elektronik olarak oluşturulmuştur.'))}</span><span>1 / 1</span></div>
</body>
</html>`;
};
