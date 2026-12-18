import { getLanguage } from '@/shared/i18n';

const trOnes = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz'];
const trTens = ['', 'On', 'Yirmi', 'Otuz', 'Kırk', 'Elli', 'Altmış', 'Yetmiş', 'Seksen', 'Doksan'];
const trScales = ['', 'Bin', 'Milyon', 'Milyar', 'Trilyon'];

const enOnes = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const enTens = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];
const enScales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

const word = (list: string[], index: number) => list[index] ?? '';

const splitGroups = (value: number): number[] => {
  const groups: number[] = [];
  let rest = value;
  do {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  } while (rest > 0);
  return groups;
};

const trHundreds = (value: number): string => {
  const hundreds = Math.floor(value / 100);
  const prefix = hundreds === 0 ? '' : `${hundreds === 1 ? '' : word(trOnes, hundreds)}Yüz`;
  return `${prefix}${word(trTens, Math.floor((value % 100) / 10))}${word(trOnes, value % 10)}`;
};

const toTurkishWords = (value: number): string => {
  if (value === 0) return 'Sıfır';
  return splitGroups(value)
    .map((group, index) => {
      if (group === 0) return '';
      if (index === 1 && group === 1) return 'Bin';
      return `${trHundreds(group)}${word(trScales, index)}`;
    })
    .reverse()
    .join('');
};

const enHundreds = (value: number): string => {
  const words: string[] = [];
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds > 0) words.push(word(enOnes, hundreds), 'Hundred');
  if (rest >= 20) words.push(word(enTens, Math.floor(rest / 10)), word(enOnes, rest % 10));
  else words.push(word(enOnes, rest));
  return words.filter(Boolean).join(' ');
};

const toEnglishWords = (value: number): string => {
  if (value === 0) return 'Zero';
  return splitGroups(value)
    .map((group, index) =>
      group === 0 ? '' : `${enHundreds(group)} ${word(enScales, index)}`.trim(),
    )
    .reverse()
    .filter(Boolean)
    .join(' ');
};

export const formatAmountInWords = (amount: number, currency = 'TRY'): string => {
  const cents = Math.round(Math.abs(amount) * 100);
  const whole = Math.floor(cents / 100);
  const fraction = cents % 100;
  const code = currency.toUpperCase();
  const isLira = code === 'TRY';

  if (getLanguage() === 'en') {
    const main = `${toEnglishWords(whole)} ${code}`;
    return fraction ? `${main} and ${toEnglishWords(fraction)} Cents` : main;
  }
  const main = `${toTurkishWords(whole)}${isLira ? 'TL' : code}`;
  return fraction ? `${main} ${toTurkishWords(fraction)}${isLira ? 'Kr' : 'Sent'}` : main;
};
