import type { ChildrenData } from './types';

export function getAddRestriction(data: ChildrenData): string | null {
  const { parentInfo, registeredChildren, availableToAddChildren } = data;

  if (!parentInfo.hasActiveContract) {
    return 'Çocuk eklemek için aktif bir sözleşmeniz olmalıdır.';
  }
  if (registeredChildren.length >= parentInfo.maxAllowedChildren) {
    return `En fazla ${parentInfo.maxAllowedChildren} çocuk ekleyebilirsiniz.`;
  }
  if (availableToAddChildren.length === 0) {
    return 'Ekleyebileceğiniz başka çocuk bulunmuyor.';
  }
  return null;
}
