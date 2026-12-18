import { z } from 'zod';

import { isValidIdentityNumber, isValidPhone, isValidTurkishIban } from '../lib';

const MAX_DESCRIPTION_LENGTH = 50;

const isMoneyAmount = (amount: number) =>
  Number.isFinite(amount) && amount > 0 && Math.round(amount * 100) / 100 === amount;

export const newTransferSchema = z.object({
  recipient: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('IBAN'), iban: z.string().refine(isValidTurkishIban) }),
    z.object({
      kind: z.literal('IDENTITY_NUMBER'),
      identityNumber: z.string().refine(isValidIdentityNumber),
    }),
  ]),
  recipientName: z.string().regex(/^\s*\S{2,}(?:\s+\S{2,})+\s*$/),
  amount: z.number().refine(isMoneyAmount),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
});

export const childInvitationSchema = z.object({
  childId: z.string().min(1),
  phone: z.string().refine(isValidPhone),
});
