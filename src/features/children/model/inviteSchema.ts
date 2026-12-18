import { z } from 'zod';

import { isValidPhone } from '@/shared/lib';
import { t } from '@/shared/i18n';

export const PHONE_ERROR = t('5 ile başlayan 10 haneli cep telefonu numarası girin.');

export const inviteSchema = z.object({
  phone: z.string().refine(isValidPhone, PHONE_ERROR),
  hasAcceptedContract: z.boolean().refine(Boolean, t('Sözleşmeyi onaylayın.')),
});

export type InviteForm = z.infer<typeof inviteSchema>;
