import { areAncestorsEnabled, hasChanges, resolveValues } from '../model/permissionRules';

const parents = { pos: 'card', contactless: 'pos', atm: 'card' };
const allOn = { card: true, pos: true, contactless: true, atm: true };

describe('resolveValues', () => {
  it('ana switch kapanınca zincirdeki tüm izinleri kapatır', () => {
    expect(resolveValues({ ...allOn, card: false }, parents)).toEqual({
      card: false,
      pos: false,
      contactless: false,
      atm: false,
    });
  });

  it('ara izin kapanınca yalnızca ona bağlı olanları kapatır', () => {
    expect(resolveValues({ ...allOn, pos: false }, parents)).toEqual({
      card: true,
      pos: false,
      contactless: false,
      atm: true,
    });
  });
});

it('döngüsel bağımlılıkta sonsuz döngüye girmez', () => {
  expect(areAncestorsEnabled('a', { a: true, b: true }, { a: 'b', b: 'a' })).toBe(true);
});

describe('hasChanges', () => {
  it('değişiklik geri alınınca temiz sayar', () => {
    expect(hasChanges(allOn, { ...allOn, atm: false }, parents)).toBe(true);
    expect(hasChanges(allOn, { ...allOn }, parents)).toBe(false);
  });

  it('kapalı üst iznin altındaki etkisiz farkı değişiklik saymaz', () => {
    const saved = { ...allOn, pos: false, contactless: false };
    expect(hasChanges(saved, { ...saved, contactless: true }, parents)).toBe(false);
  });
});
