import { createContext, useContext } from 'react';
import { createStore, useStore } from 'zustand';

import {
  collectAmounts,
  collectLimits,
  getChangedLimits,
  getLimitsToSave,
  hasInvalidLimit,
} from './limitRules';
import {
  areAncestorsEnabled,
  collectParents,
  collectValues,
  getChangedIds,
  isEffectivelyEnabled,
  type PermissionParents,
  resolveValues,
} from './permissionRules';
import type {
  LimitAmounts,
  PermissionTab,
  PermissionUpdate,
  PermissionValues,
  SpendingLimit,
} from './types';

interface PermissionDraftState {
  parents: PermissionParents;
  saved: PermissionValues;
  draft: PermissionValues;
  limits: SpendingLimit[];
  amounts: LimitAmounts;
  toggle: (id: string) => void;
  setAmount: (id: string, amount: number) => void;
  sync: (tabs: PermissionTab[]) => void;
}

const fromTabs = (tabs: PermissionTab[]) => {
  const limits = collectLimits(tabs);
  return {
    parents: collectParents(tabs),
    saved: collectValues(tabs),
    draft: collectValues(tabs),
    limits,
    amounts: collectAmounts(limits),
  };
};

export const createPermissionDraftStore = (tabs: PermissionTab[]) =>
  createStore<PermissionDraftState>()((set) => ({
    ...fromTabs(tabs),
    toggle: (id) => set(({ draft }) => ({ draft: { ...draft, [id]: !draft[id] } })),
    setAmount: (id, amount) => set(({ amounts }) => ({ amounts: { ...amounts, [id]: amount } })),
    sync: (nextTabs) => set(fromTabs(nextTabs)),
  }));

type PermissionDraftStore = ReturnType<typeof createPermissionDraftStore>;

export const PermissionDraftContext = createContext<PermissionDraftStore | null>(null);

export function usePermissionDraft<T>(selector: (state: PermissionDraftState) => T): T {
  const store = useContext(PermissionDraftContext);
  if (!store) throw new Error('usePermissionDraft, PermissionDraftContext içinde kullanılmalıdır.');
  return useStore(store, selector);
}

export const selectIsEnabled = (id: string) => (state: PermissionDraftState) =>
  isEffectivelyEnabled(id, state.draft, state.parents);

export const selectIsLocked = (id: string) => (state: PermissionDraftState) =>
  !areAncestorsEnabled(id, state.draft, state.parents);

export const selectAmount = (id: string) => (state: PermissionDraftState) => state.amounts[id] ?? 0;

export const selectIsDirty = (state: PermissionDraftState) =>
  getChangedIds(state.saved, state.draft, state.parents).length > 0 ||
  getChangedLimits(state).length > 0;

export const selectCanSave = (state: PermissionDraftState) =>
  selectIsDirty(state) && !hasInvalidLimit(state);

export const selectUpdate = (state: PermissionDraftState): PermissionUpdate => ({
  permissions: resolveValues(state.draft, state.parents),
  limits: getLimitsToSave(state),
});
