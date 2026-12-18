import { z } from 'zod';

import {
  getIbanError,
  getIdentityNumberError,
  isValidRecipientName,
  validateTransferAmount,
} from './validateTransfer';
import { t } from '@/shared/i18n';

const MAX_DESCRIPTION_LENGTH = 50;

export interface TransferLimits {
  ownIban: string;
  balance: number;
  maxAmount: number;
}

export const createTransferFormSchema = ({ ownIban, balance, maxAmount }: TransferLimits) =>
  z
    .object({
      kind: z.enum(['IBAN', 'IDENTITY_NUMBER']),
      ibanDigits: z.string(),
      identityNumber: z.string(),
      recipientName: z.string(),
      amount: z.number(),
      note: z.string().max(MAX_DESCRIPTION_LENGTH),
    })
    .superRefine((form, context) => {
      const fail = (path: keyof typeof form, message: string | null) => {
        if (message) context.addIssue({ code: 'custom', path: [path], message });
      };
      if (form.kind === 'IBAN') {
        fail(
          'ibanDigits',
          form.ibanDigits === ''
            ? t('IBAN girin.')
            : getIbanError(`TR${form.ibanDigits}`, ownIban, true),
        );
      } else {
        fail(
          'identityNumber',
          form.identityNumber === ''
            ? t('TCKN girin.')
            : getIdentityNumberError(form.identityNumber, true),
        );
      }
      fail(
        'recipientName',
        isValidRecipientName(form.recipientName) ? null : t('Alıcının adını ve soyadını girin.'),
      );
      fail('amount', validateTransferAmount(form.amount, balance, maxAmount));
    });

export type TransferForm = z.infer<ReturnType<typeof createTransferFormSchema>>;
