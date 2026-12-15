import type { PermissionTab, PermissionValues } from './types';

export type PermissionParents = Record<string, string>;

export const collectParents = (tabs: PermissionTab[]): PermissionParents =>
  Object.fromEntries(
    tabs.flatMap(({ permissions }) => permissions.map(({ id, dependsOn }) => [id, dependsOn])),
  );

export const collectValues = (tabs: PermissionTab[]): PermissionValues =>
  Object.fromEntries(
    tabs.flatMap(({ masterToggle, permissions }) =>
      [masterToggle, ...permissions].map(({ id, isEnabled }) => [id, isEnabled]),
    ),
  );

export function areAncestorsEnabled(
  id: string,
  values: PermissionValues,
  parents: PermissionParents,
): boolean {
  const visited = new Set([id]);
  let parentId = parents[id];
  while (parentId !== undefined && !visited.has(parentId)) {
    if (!values[parentId]) return false;
    visited.add(parentId);
    parentId = parents[parentId];
  }
  return true;
}

export const isEffectivelyEnabled = (
  id: string,
  values: PermissionValues,
  parents: PermissionParents,
): boolean => Boolean(values[id]) && areAncestorsEnabled(id, values, parents);

export const resolveValues = (
  values: PermissionValues,
  parents: PermissionParents,
): PermissionValues =>
  Object.fromEntries(
    Object.keys(values).map((id) => [id, isEffectivelyEnabled(id, values, parents)]),
  );

export function getChangedIds(
  saved: PermissionValues,
  draft: PermissionValues,
  parents: PermissionParents,
): string[] {
  const current = resolveValues(draft, parents);
  const initial = resolveValues(saved, parents);
  return Object.keys(current).filter((id) => current[id] !== initial[id]);
}

export interface PermissionChange {
  id: string;
  title: string;
  isEnabled: boolean;
}

export function describeChanges(
  tabs: PermissionTab[],
  saved: PermissionValues,
  draft: PermissionValues,
): PermissionChange[] {
  const parents = collectParents(tabs);
  const changedIds = new Set(getChangedIds(saved, draft, parents));
  return tabs
    .flatMap(({ masterToggle, permissions }) => [masterToggle, ...permissions])
    .filter(({ id }) => changedIds.has(id))
    .map(({ id, title }) => ({
      id,
      title,
      isEnabled: isEffectivelyEnabled(id, draft, parents),
    }));
}
