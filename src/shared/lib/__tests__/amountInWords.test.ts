import { changeLanguage } from '@/shared/i18n';

import { formatAmountInWords } from '../amountInWords';

afterEach(() => changeLanguage('tr'));

it('tutarı Türkçe yazıyla yazar', () => {
  expect(formatAmountInWords(30000)).toBe('OtuzBinTL');
  expect(formatAmountInWords(1000)).toBe('BinTL');
  expect(formatAmountInWords(100)).toBe('YüzTL');
  expect(formatAmountInWords(0)).toBe('SıfırTL');
  expect(formatAmountInWords(125.5)).toBe('YüzYirmiBeşTL ElliKr');
  expect(formatAmountInWords(1_001_011)).toBe('BirMilyonBinOnBirTL');
  expect(formatAmountInWords(-2000, 'USD')).toBe('İkiBinUSD');
  expect(formatAmountInWords(0.05, 'EUR')).toBe('SıfırEUR BeşSent');
});

it('tutarı İngilizce yazıyla yazar', async () => {
  await changeLanguage('en');
  expect(formatAmountInWords(30000)).toBe('Thirty Thousand TRY');
  expect(formatAmountInWords(125.5, 'USD')).toBe('One Hundred Twenty Five USD and Fifty Cents');
  expect(formatAmountInWords(1_000_013)).toBe('One Million Thirteen TRY');
});
