import { toTitleCase } from '../toTitleCase';

it('Türkçe harf kurallarıyla yalnızca baş harfleri büyütür', () => {
  expect(toTitleCase('HARCAMA KONTROLÜ')).toBe('Harcama Kontrolü');
  expect(toTitleCase('YETKİ VE LİMİTLER')).toBe('Yetki ve Limitler');
  expect(toTitleCase('İŞLEM IŞIK')).toBe('İşlem Işık');
});
