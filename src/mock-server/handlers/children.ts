import type {
  ChildInvitation,
  ChildrenData,
  RegisteredChild,
  ResultModalContent,
} from '@/features/children';
import { childInvitationSchema } from '@/shared/api';

import { db, seed } from '../db';
import { HttpError } from '../HttpError';
import { getCardStatus } from './permissions';

const withCardStatus = (child: RegisteredChild): RegisteredChild => {
  const { account } = child;
  if (!account) return child;
  return {
    ...child,
    account: { ...account, card: { ...account.card, cardStatus: getCardStatus(child.id) } },
  };
};

export const listChildren = (): ChildrenData => {
  const { registeredChildren, availableToAddChildren, parentInfo } = db.children;
  return {
    parentInfo,
    registeredChildren: registeredChildren.map(withCardStatus),
    availableToAddChildren: availableToAddChildren.filter(
      ({ id }) => !registeredChildren.some((child) => child.id === id),
    ),
  };
};

export const addChild = ({ childId, phone }: ChildInvitation): ResultModalContent => {
  const { parentInfo, registeredChildren } = db.children;
  const candidate = listChildren().availableToAddChildren.find(({ id }) => id === childId);

  if (!candidate) {
    throw new HttpError(404, 'CHILD_NOT_FOUND', 'Eklenebilecek çocuk bulunamadı.');
  }
  if (!parentInfo.hasActiveContract) {
    throw new HttpError(403, 'CONTRACT_REQUIRED', 'Çocuk eklemek için aktif sözleşme gerekir.');
  }
  if (!childInvitationSchema.shape.phone.safeParse(phone).success) {
    throw new HttpError(422, 'INVALID_PHONE', 'Geçerli bir cep telefonu numarası girin.');
  }
  if (registeredChildren.length >= parentInfo.maxAllowedChildren) {
    throw new HttpError(
      409,
      'CHILD_LIMIT_REACHED',
      `En fazla ${parentInfo.maxAllowedChildren} çocuk ekleyebilirsiniz.`,
    );
  }

  const { verificationScenario, expectedModal, ...identity } = candidate;
  if (verificationScenario === 'SUCCESS') {
    registeredChildren.push({
      ...identity,
      status: 'ACTIVE',
      addedAt: new Date().toISOString(),
    });
  }
  return expectedModal;
};

const makeAvailable = (child: RegisteredChild) => {
  const { availableToAddChildren } = db.children;
  if (availableToAddChildren.some(({ id }) => id === child.id)) return;

  const template = seed.children.availableToAddChildren.find(
    ({ verificationScenario }) => verificationScenario === 'SUCCESS',
  );
  if (!template) return;
  const { status, addedAt, ...identity } = child;
  availableToAddChildren.push({
    ...identity,
    verificationScenario: 'SUCCESS',
    expectedModal: {
      ...template.expectedModal,
      message: template.expectedModal.message.replace(template.fullName, child.fullName),
    },
  });
};

export const remindChild = (childId: string): null => {
  const child = db.children.registeredChildren.find(({ id }) => id === childId);
  if (child?.status !== 'PENDING') {
    throw new HttpError(409, 'NOT_PENDING', 'Bu üyelik onay beklemiyor.');
  }
  return null;
};

export const removeChild = (childId: string): null => {
  const { registeredChildren } = db.children;
  const index = registeredChildren.findIndex(({ id }) => id === childId);
  if (index === -1) throw new HttpError(404, 'CHILD_NOT_FOUND', 'Çocuk bulunamadı.');

  const [removed] = registeredChildren.splice(index, 1);
  delete db.permissions.permissionsByChild[childId];
  if (removed) makeAvailable(removed);
  return null;
};
