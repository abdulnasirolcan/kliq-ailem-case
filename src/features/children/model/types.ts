export interface ParentInfo {
  parentId: string;
  fullName: string;
  hasActiveContract: boolean;
  maxAllowedChildren: number;
}

export type CardStatus = 'ACTIVE' | 'FROZEN' | 'INACTIVE' | 'CANCELLED';

export interface ChildCard {
  cardId: string;
  maskedCardNumber: string;
  cardType: string;
  cardStatus: CardStatus;
  dailyLimit: number;
}

export interface ChildAccount {
  accountNumber: string;
  iban: string;
  branchName: string;
  currency: string;
  balance: number;
  formattedBalance: string;
  availableBalance: number;
  blockedAmount: number;
  card: ChildCard;
}

interface ChildIdentity {
  id: string;
  fullName: string;
  maskedIdentityNumber: string;
  birthDate: string;
  age: number;
  avatarUrl: string;
}

export type MembershipStatus = 'ACTIVE' | 'PENDING';

export interface RegisteredChild extends ChildIdentity {
  status: MembershipStatus;
  addedAt: string;
  account?: ChildAccount;
}

export type VerificationScenario = 'SUCCESS' | 'ERROR_MERNIS_CONTRACT' | 'ERROR_AGE_LIMIT';

export interface ResultModalContent {
  type: 'SUCCESS' | 'ERROR';
  errorCode?: string;
  title: string;
  message: string;
  primaryButtonText: string;
  secondaryButtonText?: string;
}

export interface AvailableChild extends ChildIdentity {
  verificationScenario: VerificationScenario;
  expectedModal: ResultModalContent;
}

export interface ChildInvitation {
  childId: string;
  phone: string;
}

export interface FamilyContract {
  title: string;
  version: string;
  sections: { title: string; body: string }[];
}

export interface ChildrenData {
  parentInfo: ParentInfo;
  registeredChildren: RegisteredChild[];
  availableToAddChildren: AvailableChild[];
}
