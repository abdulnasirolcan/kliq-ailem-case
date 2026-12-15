import { createContext, useContext } from 'react';
import { createStore, useStore } from 'zustand';

import {
  areAncestorsEnabled,
  collectParents,
  collectValues,
  getChangedIds,
  isEffectivelyEnabled,
  type PermissionParents,
  resolveValues,
} from './permissionRules';
import type { PermissionTab, PermissionValues } from './types';

interface PermissionDraftState {
  parents: PermissionParents;
  saved: PermissionValues;
  draft: PermissionValues;
  toggle: (id: string) => void;
  sync: (tabs: PermissionTab[]) => void;
}

const fromTabs = (tabs: PermissionTab[]) => ({
  parents: collectParents(tabs),
  saved: collectValues(tabs),
  draft: collectValues(tabs),
});

export const createPermissionDraftStore = (tabs: PermissionTab[]) =>
  createStore<PermissionDraftState>()((set) => ({
    ...fromTabs(tabs),
    toggle: (id) => set(({ draft }) => ({ draft: { ...draft, [id]: !draft[id] } })),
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

export const selectIsDirty = ({ saved, draft, parents }: PermissionDraftState) =>
  getChangedIds(saved, draft, parents).length > 0;

export const selectValuesToSave = ({ draft, parents }: PermissionDraftState) =>
  resolveValues(draft, parents);
