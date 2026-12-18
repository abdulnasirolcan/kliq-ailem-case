import { z } from 'zod';

import { isValidPhone } from '@/shared/lib';

export const PHONE_ERROR = '5 ile başlayan 10 haneli cep telefonu numarası girin.';

export const inviteSchema = z.object({
  phone: z.string().refine(isValidPhone, PHONE_ERROR),
  hasAcceptedContract: z.boolean().refine(Boolean, 'Sözleşmeyi onaylayın.'),
});

export type InviteForm = z.infer<typeof inviteSchema>;
