import { addChild, getChildren, removeChild } from '../childrenService';
import { db, resetDb } from '../mockDb';
import { getPermissions, savePermissions } from '../permissionsService';
import { getTransactions } from '../transactionsService';

beforeEach(resetDb);

describe('childrenService', () => {
  it('doğrulanan çocuğu listeye ekler ve seçeneklerden çıkarır', async () => {
    const modal = await addChild('chd_103');
    const { registeredChildren, availableToAddChildren } = await getChildren();

    expect(modal.type).toBe('SUCCESS');
    expect(registeredChildren.map(({ id }) => id)).toContain('chd_103');
    expect(availableToAddChildren.map(({ id }) => id)).not.toContain('chd_103');
  });

  it.each([
    ['chd_104', 'ERR-CHD-409'],
    ['chd_105', 'ERR-CHD-422'],
  ])('%s için %s modalını döner ve çocuğu eklemez', async (childId, errorCode) => {
    const modal = await addChild(childId);
    const { registeredChildren } = await getChildren();

    expect(modal).toMatchObject({ type: 'ERROR', errorCode });
    expect(registeredChildren).toHaveLength(2);
  });

  it('maksimum çocuk sayısı aşılınca eklemeyi reddeder', async () => {
    db.children.parentInfo.maxAllowedChildren = 2;
    await expect(addChild('chd_103')).rejects.toMatchObject({ code: 'CHILD_LIMIT_REACHED' });
  });

  it('çocuğu listeden kaldırır', async () => {
    await removeChild('chd_102');
    const { registeredChildren } = await getChildren();
    expect(registeredChildren.map(({ id }) => id)).toEqual(['chd_101']);
  });

  it('dönen veri değiştirilse de kaynak etkilenmez', async () => {
    const first = await getChildren();
    first.registeredChildren.length = 0;
    expect((await getChildren()).registeredChildren).toHaveLength(2);
  });
});

describe('transactionsService', () => {
  it('kaydı olmayan çocuk için boş durum döner', async () => {
    const result = await getTransactions('chd_103');
    expect(result).toMatchObject({ childId: 'chd_103', items: [] });
    expect(result.emptyState).toBeDefined();
  });
});

describe('permissionsService', () => {
  it('kaydedilen izinleri sonraki okumada döner', async () => {
    await savePermissions('chd_101', { perm_qr_operations: false });
    const { tabs } = await getPermissions('chd_101');
    const permission = tabs[0]?.permissions.find(({ id }) => id === 'perm_qr_operations');
    expect(permission?.isEnabled).toBe(false);
  });

  it('izin kaydı olmayan çocukta her şey kapalı başlar ve kendi kartı görünür', async () => {
    const { tabs } = await getPermissions('chd_102');
    const toggles = tabs.flatMap((tab) => [tab.masterToggle, ...tab.permissions]);
    expect(toggles.every(({ isEnabled }) => !isEnabled)).toBe(true);
    expect(tabs[1]?.cardSummary?.maskedNumber).toBe('5400 **** **** 9012');
  });
});
