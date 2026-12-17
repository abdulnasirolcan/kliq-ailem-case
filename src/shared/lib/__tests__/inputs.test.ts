import {
  formatAmountInput,
  formatPeriod,
  applyPhoneEdit,
  formatPhone,
  isValidPhone,
  parseAmountInput,
  parseDay,
  parsePhoneInput,
  toDayKey,
} from '@/shared/lib';

it('tutarı binlik ayraçla gösterir ve geri okur', () => {
  expect(formatAmountInput(1000000)).toBe('1.000.000');
  expect(parseAmountInput('1.000.000')).toBe(1000000);
  expect(formatAmountInput(parseAmountInput(''))).toBe('');
});

it.each(['5321234567', '0532 123 45 67', '+90 532 123 45 67'])('%s numarasını tanır', (text) => {
  const digits = parsePhoneInput(text);
  expect(isValidPhone(digits)).toBe(true);
  expect(formatPhone(digits)).toBe('(532) 123 45 67');
});

it('sabit hat numarasını kabul etmez', () => {
  expect(isValidPhone(parsePhoneInput('0212 123 45 67'))).toBe(false);
});

it('gün anahtarı tarihe çevrilip geri alınınca değişmez', () => {
  expect(toDayKey(parseDay('2026-10-05'))).toBe('2026-10-05');
});

it('dönemi ilk ve son işlemin aylarından üretir', () => {
  expect(formatPeriod(['2026-10-23T13:45:00Z', '2026-10-05'])).toBe('Ekim 2026');
  expect(formatPeriod(['2026-12-16', '2026-10-05'])).toBe('Ekim – Aralık 2026');
  expect(formatPeriod(['2027-01-02', '2026-12-16'])).toBe('Aralık 2026 – Ocak 2027');
});

it('telefonu yazarken Figma biçiminde gösterir, ayraç silinince son rakamı siler', () => {
  expect(formatPhone('53')).toBe('(53');
  expect(formatPhone('532')).toBe('(532');
  expect(formatPhone('5321')).toBe('(532) 1');
  expect(applyPhoneEdit('5321', '(532) ')).toBe('532');
  expect(applyPhoneEdit('532', '(53')).toBe('53');
  expect(applyPhoneEdit('53', '(534')).toBe('534');
});
