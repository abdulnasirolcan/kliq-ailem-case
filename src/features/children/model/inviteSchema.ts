import { z } from 'zod';

import { isValidPhone } from '@/shared/lib';
import { t } from '@/shared/i18n';

export const inviteSchema = z.object({
  phone: z.string().refine(isValidPhone, {
    error: () => t('5 ile başlayan 10 haneli cep telefonu numarası girin.'),
  }),
  hasAcceptedContract: z.boolean().refine(Boolean, { error: () => t('Sözleşmeyi onaylayın.') }),
});

export type InviteForm = z.infer<typeof inviteSchema>;
