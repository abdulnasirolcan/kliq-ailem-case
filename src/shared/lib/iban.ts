export const TR_IBAN_LENGTH = 26;

const bankNames: Record<string, string> = {
  '00010': 'Ziraat Bankası',
  '00012': 'Halkbank',
  '00015': 'VakıfBank',
  '00032': 'TEB',
  '00046': 'Akbank',
  '00059': 'Şekerbank',
  '00062': 'Garanti BBVA',
  '00064': 'İş Bankası',
  '00067': 'Yapı Kredi',
  '00099': 'ING',
  '00111': 'QNB',
  '00123': 'HSBC',
  '00134': 'DenizBank',
  '00203': 'Albaraka Türk',
  '00205': 'Kuveyt Türk',
  '00206': 'Türkiye Finans',
  '00209': 'Ziraat Katılım',
  '00210': 'Vakıf Katılım',
};

export const normalizeIban = (text: string): string =>
  text.toLocaleUpperCase('en-US').replace(/[^A-Z0-9]/g, '');

export function hasValidIbanChecksum(iban: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return false;
  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  let remainder = 0;
  for (const character of rearranged) {
    const value = Number.parseInt(character, 36);
    remainder = value > 9 ? (remainder * 100 + value) % 97 : (remainder * 10 + value) % 97;
  }
  return remainder === 1;
}

export const isValidTurkishIban = (iban: string): boolean =>
  iban.length === TR_IBAN_LENGTH && /^TR\d{24}$/.test(iban) && hasValidIbanChecksum(iban);

export const getBankName = (iban: string): string | null =>
  iban.startsWith('TR') && iban.length >= 9 ? (bankNames[iban.slice(4, 9)] ?? null) : null;

export function findTurkishIban(text: string): string | null {
  const candidates = (text.match(/TR[\s-]*(?:\d[\s-]*){24}/gi) ?? []).map((match) =>
    normalizeIban(match).slice(0, TR_IBAN_LENGTH),
  );
  return candidates.find(isValidTurkishIban) ?? candidates[0] ?? null;
}

export const formatIban = (iban: string): string => iban.replace(/(.{4})(?=.)/g, '$1 ');
