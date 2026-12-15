import { formatCurrency, getInitials } from '..';

it.each([
  [0, '0,00 TL'],
  [4250.75, '4.250,75 TL'],
  [1234567.5, '1.234.567,50 TL'],
])('%d tutarını %s olarak yazar', (amount, expected) => {
  expect(formatCurrency(amount)).toBe(expected);
});

it.each([
  ['Zeynep Nazlıcan İdil Yılmaz', 'ZY'],
  ['ilker şen', 'İŞ'],
  ['Can', 'C'],
])('%s için %s baş harflerini üretir', (name, expected) => {
  expect(getInitials(name)).toBe(expected);
});
