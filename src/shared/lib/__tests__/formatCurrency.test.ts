import {
  formatCurrency,
  formatSignedCurrency,
  getCurrencySymbol,
  maskCurrency,
} from '../formatCurrency';

it('TL tasarımdaki gibi sonda, diğer para birimleri kendi simgesiyle yazılır', () => {
  expect(formatCurrency(255500)).toBe('255.500,00 TL');
  expect(formatCurrency(1250.5, 'TRY')).toBe('1.250,50 TL');
  expect(formatCurrency(1250.5, 'USD')).toBe('$1.250,50');
  expect(formatCurrency(1250.5, 'eur')).toBe('€1.250,50');
  expect(formatCurrency(1250.5, 'US')).toBe('1.250,50 US');
});

it('işaretli tutar ve alan simgesi para birimini izler', () => {
  expect(formatSignedCurrency(-90, 'USD')).toBe('-$90,00');
  expect(formatSignedCurrency(2000)).toBe('+2.000,00 TL');
  expect(getCurrencySymbol()).toBe('TL');
  expect(getCurrencySymbol('EUR')).toBe('€');
});

it('gizli bakiye maskesi para birimini korur', () => {
  expect(maskCurrency()).toBe('•••••• TL');
  expect(maskCurrency('USD')).toBe('$••••••');
});
