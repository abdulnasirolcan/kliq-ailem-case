import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver } from 'react-hook-form';
import { z } from 'zod';

import { validateAmount } from './validateAmount';

const MAX_NOTE_LENGTH = 50;

export interface AmountLimit {
  maxAmount: number;
}

const amountWithin = (maxAmount: number) =>
  z.number().superRefine((amount, context) => {
    const message = validateAmount(amount, maxAmount);
    if (message) context.addIssue({ code: 'custom', message });
  });

export const createTopUpSchema = (maxAmount: number) =>
  z.object({ bankAccountId: z.string().min(1), amount: amountWithin(maxAmount) });

export const createMoneyRequestSchema = (maxAmount: number) =>
  z.object({
    contactId: z.string().min(1),
    amount: amountWithin(maxAmount),
    note: z.string().max(MAX_NOTE_LENGTH),
  });

export type TopUpForm = z.infer<ReturnType<typeof createTopUpSchema>>;
export type MoneyRequestForm = z.infer<ReturnType<typeof createMoneyRequestSchema>>;

export const limitedResolver =
  <Form extends Record<string, unknown>>(
    createSchema: (maxAmount: number) => z.ZodType<Form, Form>,
  ): Resolver<Form, AmountLimit> =>
  (values, limit, options) =>
    zodResolver(createSchema(limit?.maxAmount ?? 0))(values, limit, options);
