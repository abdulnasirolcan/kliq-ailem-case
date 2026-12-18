import { getLanguage, t } from '@/shared/i18n';
import { formatIban } from '@/shared/lib';
import { lightColors as colors } from '@/shared/theme';

import { getChannelLabel, getTypeLabel } from './labels';
import type { Receipt, ReceiptParty } from './types';

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => entities[char] ?? char);

const logo = `<svg width="36" height="36" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="7.33" fill="${colors.primaryGlow}"/><path d="M10.8175 10.7714L9.75735 9.63557L8.69721 8.49969L10.8112 6.23444C10.926 6.11282 10.9874 5.95159 10.9912 5.7882C10.9948 5.66163 10.9638 5.53382 10.8965 5.4221C10.7319 5.15782 10.4542 5 10.1531 5H5.8822C5.3958 5 5 5.41096 5 5.916V11.084C5 11.589 5.3958 12 5.8822 12H10.1531C10.4879 12 10.7898 11.8069 10.9415 11.4959L10.943 11.4925C11.052 11.2573 11.0017 10.9676 10.8175 10.7718V10.7714ZM5.35735 5.91879C5.35735 5.61861 5.59281 5.37414 5.88191 5.37414H10.1529C10.332 5.37414 10.4974 5.46852 10.5945 5.62449C10.6229 5.67153 10.636 5.72538 10.6345 5.77922C10.6321 5.84947 10.605 5.9191 10.5549 5.97232L8.40752 8.27347C7.54975 7.85942 5.63304 6.78683 5.35735 5.9519V5.91879ZM10.6214 11.3297C10.5308 11.5141 10.3513 11.6283 10.1529 11.6283H5.88191C5.59281 11.6283 5.35735 11.3839 5.35735 11.0837V6.63488C5.66881 7.00407 6.16683 7.40358 6.84726 7.8294C7.53455 8.25924 8.17862 8.57272 8.33807 8.64854L10.5609 11.0302L10.5615 11.0308C10.6273 11.1007 10.6711 11.2202 10.6214 11.3294V11.3297Z" fill="${colors.brand}"/><path d="M9.49418 8.49629L10.8234 9.89505V7.10062L10.1588 7.8L9.49418 8.49629Z" fill="${colors.brand}"/></svg>`;

const row = (label: string, value: string, className = '') =>
  `<tr class="${className}"><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`;

const party = (title: string, { name, iban }: ReceiptParty) => `<div class="party">
<div class="caption">${escapeHtml(title)}</div>
<div class="name">${escapeHtml(name)}</div>
<div class="iban"><span>IBAN</span> ${escapeHtml(iban ? formatIban(iban) : '-')}</div>
</div>`;

const section = (title: string, rows: string) =>
  `<div class="section"><div class="caption">${escapeHtml(title)}</div><table>${rows}</table></div>`;

export const createReceiptHtml = (receipt: Receipt): string => `<!DOCTYPE html>
<html lang="${getLanguage()}">
<head>
<meta charset="utf-8" />
<style>
@page { margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: -apple-system, Roboto, sans-serif; color: ${colors.text}; font-size: 13px; }
.header { display: flex; justify-content: space-between; align-items: center; padding: 32px 48px; background: ${colors.brand}; color: ${colors.onBrand}; border-bottom: 4px solid ${colors.primary}; }
.brand { display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 800; letter-spacing: 0.5px; }
.doc { text-align: right; }
.doc .title { font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
.doc .number { margin-top: 4px; font-size: 12px; opacity: 0.8; }
.content { padding: 32px 48px 0; }
.amount { padding: 24px; text-align: center; background: ${colors.background}; border: 1px solid ${colors.disabled}; border-radius: 12px; }
.amount .type { color: ${colors.textMuted}; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
.amount .value { margin: 8px 0 12px; font-size: 32px; font-weight: 800; }
.badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: ${colors.successSoft}; color: ${colors.success}; font-size: 11px; font-weight: 700; }
.parties { display: flex; gap: 16px; margin-top: 24px; }
.party { flex: 1; padding: 16px; border: 1px solid ${colors.disabled}; border-left: 4px solid ${colors.primary}; border-radius: 8px; }
.caption { margin-bottom: 8px; color: ${colors.textMuted}; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
.party .name { font-size: 15px; font-weight: 700; }
.party .iban { margin-top: 6px; font-size: 12px; }
.party .iban span { color: ${colors.textMuted}; font-weight: 700; }
.section { margin-top: 24px; }
table { width: 100%; border-collapse: collapse; }
td { padding: 9px 0; border-bottom: 1px solid ${colors.disabled}; }
td:first-child { color: ${colors.textMuted}; }
td:last-child { text-align: right; font-weight: 600; }
.total td { border-bottom: 0; padding-top: 16px; color: ${colors.text}; font-size: 18px; font-weight: 800; }
.footer { margin: 40px 48px 0; padding-top: 16px; border-top: 1px dashed ${colors.border}; color: ${colors.textMuted}; font-size: 11px; text-align: center; }
</style>
</head>
<body>
<div class="header">
<div class="brand">${logo}Kliq</div>
<div class="doc"><div class="title">${escapeHtml(t('İşlem Dekontu'))}</div><div class="number">${escapeHtml(t('Dekont No'))}: ${escapeHtml(receipt.receiptNo)}</div></div>
</div>
<div class="content">
<div class="amount">
<div class="type">${escapeHtml(getTypeLabel(receipt))}</div>
<div class="value">${escapeHtml(receipt.formattedTotal)}</div>
<span class="badge">${escapeHtml(t('Tamamlandı'))}</span>
</div>
<div class="parties">
${party(t('Gönderen'), receipt.sender)}
${party(t('Alıcı'), receipt.receiver)}
</div>
${section(
  t('İşlem Bilgileri'),
  [
    row(t('İşlem No'), receipt.transactionId),
    row(t('İşlem Tarihi'), receipt.formattedDate),
    row(t('İşlem Tipi'), getTypeLabel(receipt)),
    row(t('Kategori'), receipt.category),
    row(t('Kanal'), getChannelLabel(receipt.channel)),
  ].join(''),
)}
${section(
  t('Tutar Bilgileri'),
  [
    row(t('Tutar'), receipt.formattedAmount),
    row(t('İşlem Ücreti'), receipt.formattedFee),
    row(t('Toplam'), receipt.formattedTotal, 'total'),
  ].join(''),
)}
</div>
<div class="footer">${escapeHtml(t('Bu belge Kliq Ailem uygulamasında elektronik olarak oluşturulmuştur.'))}</div>
</body>
</html>`;
