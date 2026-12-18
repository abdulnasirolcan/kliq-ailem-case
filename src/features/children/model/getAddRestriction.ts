import type { ChildrenData } from './types';
import { t } from '@/shared/i18n';

export function getAddRestriction(data: ChildrenData): string | null {
  const { parentInfo, registeredChildren, availableToAddChildren } = data;

  if (!parentInfo.hasActiveContract) {
    return t('Çocuk eklemek için aktif bir sözleşmeniz olmalıdır.');
  }
  if (registeredChildren.length >= parentInfo.maxAllowedChildren) {
    return t('En fazla {{count}} çocuk ekleyebilirsiniz.', {
      count: parentInfo.maxAllowedChildren,
    });
  }
  if (availableToAddChildren.length === 0) {
    return t('Ekleyebileceğiniz başka çocuk bulunmuyor.');
  }
  return null;
}
