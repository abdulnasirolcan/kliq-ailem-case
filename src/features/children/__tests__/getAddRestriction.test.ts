import childrenJson from '../../../../mock-data/children.json';
import { getAddRestriction } from '../model/getAddRestriction';
import type { ChildrenData } from '../model/types';

const data = childrenJson as ChildrenData;
const withParent = (parentInfo: Partial<ChildrenData['parentInfo']>): ChildrenData => ({
  ...data,
  parentInfo: { ...data.parentInfo, ...parentInfo },
});

it('sınıra ulaşılmadıysa eklemeye izin verir', () => {
  expect(getAddRestriction(data)).toBeNull();
});

it('maksimum çocuk sayısına ulaşılınca nedenini döner', () => {
  expect(getAddRestriction(withParent({ maxAllowedChildren: 2 }))).toBe(
    'En fazla 2 çocuk ekleyebilirsiniz.',
  );
});

it('aktif sözleşmesi olmayan velinin eklemesini engeller', () => {
  expect(getAddRestriction(withParent({ hasActiveContract: false }))).toMatch(/sözleşme/);
});
