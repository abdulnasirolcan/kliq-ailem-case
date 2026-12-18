import { apiClient } from '@/shared/api';

import en from '../locales/en.json';
import { localize, readLanguage } from '../localize';

const english = { headers: { 'Accept-Language': 'en' } };

it('Accept-Language İngilizceyse sözleşmeyi İngilizce döner, yoksa Türkçe', async () => {
  const { data: tr } = await apiClient.get<{ title: string }>('/contract');
  const { data: enContract } = await apiClient.get<{ title: string }>('/contract', english);

  expect(tr.title).toBe('Kliq Aile Sözleşmesi');
  expect(enContract.title).toBe('Kliq Family Agreement');
});

it('işlem listesindeki sekmeleri, kategorileri ve tarihleri çevirir, isimleri korur', async () => {
  const { data } = await apiClient.get<{
    filterTabs: { label: string }[];
    items: { title: string; category: string; formattedDate: string }[];
  }>('/children/chd_101/transactions', english);

  expect(data.filterTabs.map(({ label }) => label)).toEqual([
    'All',
    'Spending',
    'Incoming Transfers',
    'Pending Approval',
  ]);
  expect(data.items.map(({ category }) => category)).toContain('Digital Games & Entertainment');
  expect(data.items.map(({ title }) => title)).toContain('Migros Jet');
  expect(data.items.every(({ formattedDate }) => !/Eki|Kas|Ara/.test(formattedDate))).toBe(true);
});

it('hata mesajını istenen dilde iletir', async () => {
  await expect(
    apiClient.post('/children', { childId: 'chd_103', phone: '123' }, english),
  ).rejects.toMatchObject({ code: 'INVALID_PHONE', message: 'Enter a valid mobile phone number.' });
});

it('isim ve sayı içeren metinleri şablonla çevirir', () => {
  expect(localize('Ahmet Yılmaz - Haftalık Harçlık', 'en')).toBe('Ahmet Yılmaz - Weekly Allowance');
  expect(localize('En fazla 4 çocuk ekleyebilirsiniz.', 'en')).toBe(
    'You can add up to 4 children.',
  );
  expect(localize('Eylül 2026 – Ekim 2026', 'en')).toBe('September 2026 – October 2026');
  expect(localize('23 Eki 2026, 13:45', 'en')).toBe('23 Oct 2026, 13:45');
  expect(localize('Ahmet Yılmaz', 'en')).toBe('Ahmet Yılmaz');
});

it('dil başlığını okur', () => {
  expect(readLanguage('en-GB')).toBe('en');
  expect(readLanguage('tr')).toBe('tr');
  expect(readLanguage(undefined)).toBe('tr');
});

it('çeviri şablonlarının değişkenleri iki dilde aynıdır', () => {
  const names = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
  for (const [source, target] of Object.entries(en)) {
    expect(names(target)).toEqual(names(source));
  }
});
