import {
  findTurkishIban,
  formatIban,
  getBankName,
  hasValidIbanChecksum,
  isValidIdentityNumber,
  isValidTurkishIban,
  normalizeIban,
} from '@/shared/lib';

const GARANTI_IBAN = 'TR180006200119000006672315';

it('IBAN kontrol hanesini mod 97 ile doğrular', () => {
  expect(isValidTurkishIban(GARANTI_IBAN)).toBe(true);
  expect(isValidTurkishIban('TR430001000201012345678901')).toBe(true);
  expect(isValidTurkishIban('TR190006200119000006672315')).toBe(false);
  expect(isValidTurkishIban('TR18000620011900000667231')).toBe(false);
  expect(hasValidIbanChecksum('DE89370400440532013000')).toBe(true);
  expect(isValidTurkishIban('DE89370400440532013000')).toBe(false);
});

it('boşluklu ve küçük harfli IBAN’ı sadeleştirir ve bankayı bulur', () => {
  const iban = normalizeIban('tr18 0006 2001 1900 0006 6723 15');
  expect(iban).toBe(GARANTI_IBAN);
  expect(getBankName(iban)).toBe('Garanti BBVA');
  expect(getBankName('TR120850111101120113011405')).toBeNull();
  expect(formatIban(iban)).toBe('TR18 0006 2001 1900 0006 6723 15');
});

it('mesaj içine gömülü IBAN’ı bulur, geçerli olanı öne alır', () => {
  expect(findTurkishIban(`Ayşe Yılmaz\nIBAN: TR18 0006 2001 1900 0006 6723 15\nTeşekkürler`)).toBe(
    GARANTI_IBAN,
  );
  expect(findTurkishIban('TR19 0006 2001 1900 0006 6723 15 veya TR430001000201012345678901')).toBe(
    'TR430001000201012345678901',
  );
  expect(findTurkishIban('IBAN yok')).toBeNull();
});

it('TCKN algoritmasıyla 10. ve 11. haneyi doğrular', () => {
  expect(isValidIdentityNumber('10000000146')).toBe(true);
  expect(isValidIdentityNumber('12345678950')).toBe(true);
  expect(isValidIdentityNumber('12345678951')).toBe(false);
  expect(isValidIdentityNumber('02345678950')).toBe(false);
  expect(isValidIdentityNumber('1234567895')).toBe(false);
});
