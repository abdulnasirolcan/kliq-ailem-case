import {
  areAncestorsEnabled,
  describeChanges,
  getChangedIds,
  resolveValues,
} from '../model/permissionRules';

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

describe('getChangedIds', () => {
  it('değişiklik geri alınınca temiz sayar', () => {
    expect(getChangedIds(allOn, { ...allOn, atm: false }, parents)).toEqual(['atm']);
    expect(getChangedIds(allOn, { ...allOn }, parents)).toEqual([]);
  });

  it('kapalı üst iznin altındaki etkisiz farkı değişiklik saymaz', () => {
    const saved = { ...allOn, pos: false, contactless: false };
    expect(getChangedIds(saved, { ...saved, contactless: true }, parents)).toEqual([]);
  });
});

it('üst izin kapanınca bağlı izinleri de kapanacaklar arasında listeler', () => {
  const tabs = [
    {
      tabId: 'CARD',
      tabTitle: 'Kart',
      masterToggle: { id: 'card', title: 'Kart', description: '', isEnabled: true },
      permissions: [
        {
          id: 'pos',
          title: 'POS',
          description: '',
          isEnabled: true,
          dependsOn: 'card',
          requiresConfirmationOnEnable: false,
        },
      ],
    },
  ];
  expect(describeChanges(tabs, { card: true, pos: true }, { card: false, pos: true })).toEqual([
    { id: 'card', title: 'Kart', isEnabled: false },
    { id: 'pos', title: 'POS', isEnabled: false },
  ]);
});
