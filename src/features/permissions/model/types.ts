export const VIRTUAL_CARD_TAB_ID = 'VIRTUAL_CARD_PERMISSIONS';

export interface PermissionToggle {
  id: string;
  title: string;
  description: string;
  isEnabled: boolean;
}

export interface Permission extends PermissionToggle {
  dependsOn: string;
  requiresConfirmationOnEnable: boolean;
  confirmationWarning?: string;
}

export interface PermissionCardSummary {
  cardId: string;
  cardName: string;
  maskedNumber: string;
  badge: string;
  isCancelled?: boolean;
}

export type CardCancelReason = 'LOST' | 'STOLEN' | 'UNUSED';

export interface CardCancellation {
  cardId: string;
  reason: CardCancelReason;
}

export interface SpendingLimit {
  id: string;
  label: string;
  permissionId: string;
  amount: number;
  maxAmount: number;
  currency?: string;
}

export interface PermissionTab {
  tabId: string;
  tabTitle: string;
  cardSummary?: PermissionCardSummary;
  masterToggle: PermissionToggle;
  permissions: Permission[];
  limits?: SpendingLimit[];
}

export interface PermissionNotifications {
  saveSuccessToast: { type: string; title: string; message: string };
  saveConfirmationModal: {
    title: string;
    description: string;
    confirmButtonText: string;
    cancelButtonText: string;
  };
}

export interface ChildPermissions {
  childId: string;
  lastUpdatedAt: string;
  tabs: PermissionTab[];
  notifications: PermissionNotifications;
}

export interface PermissionsData {
  permissionsByChild: Record<string, ChildPermissions>;
}

export type PermissionValues = Record<string, boolean>;
export type LimitAmounts = Record<string, number>;

export interface PermissionUpdate {
  permissions: PermissionValues;
  limits: LimitAmounts;
}
