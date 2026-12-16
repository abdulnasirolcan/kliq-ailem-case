import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const mockRenderedRows: string[] = [];

jest.mock('../model/permissionDraftStore', () => {
  const actual = jest.requireActual<typeof import('../model/permissionDraftStore')>(
    '../model/permissionDraftStore',
  );
  return {
    ...actual,
    selectIsLocked: (id: string) => {
      mockRenderedRows.push(id);
      return actual.selectIsLocked(id);
    },
  };
});

it('bir izin değişince yalnızca o satır yeniden çizilir', async () => {
  await renderWithNavigation([
    { name: 'Permissions', params: { childId: 'chd_101', childName: 'Can Yılmaz' } },
  ]);
  const toggle = await screen.findByTestId('perm_qr_operations');
  expect(mockRenderedRows).toContain('perm_bill_payment');
  mockRenderedRows.length = 0;

  await fireEvent.press(toggle);

  expect([...new Set(mockRenderedRows)]).toEqual(['perm_qr_operations']);
});
