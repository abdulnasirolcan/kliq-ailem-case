import { newTransferSchema } from '@/shared/api';

import { createTransferFormSchema } from '../model/transferSchema';
import { createTopUpSchema } from '../model/walletFormSchemas';

const limits = { ownIban: 'TR120850111101120113011405', balance: 1000, maxAmount: 500 };

const messagesOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) =>
  Object.fromEntries(
    (result.error?.issues ?? []).map(({ path, message }) => [String(path[0]), message]),
  );

it('FAST formu seçilen alıcı türüne göre doğrular', () => {
  const schema = createTransferFormSchema(limits);
  const base = { identityNumber: '', recipientName: 'Ayşe Kaya', amount: 100, note: '' };

  expect(
    schema.safeParse({ ...base, kind: 'IBAN', ibanDigits: '180006200119000006672315' }).success,
  ).toBe(true);
  expect(
    messagesOf(schema.safeParse({ ...base, kind: 'IBAN', ibanDigits: '120850111101120113011405' })),
  ).toEqual({ ibanDigits: 'Kendi hesabınıza FAST ile gönderim yapamazsınız.' });
  expect(
    messagesOf(
      schema.safeParse({
        ...base,
        kind: 'IDENTITY_NUMBER',
        ibanDigits: '',
        identityNumber: '12345678951',
        amount: 600,
        recipientName: 'Ayşe',
      }),
    ),
  ).toEqual({
    identityNumber: 'Geçerli bir TCKN girin.',
    recipientName: 'Alıcının adını ve soyadını girin.',
    amount: 'Tek seferde en fazla 500,00 TL gönderebilirsiniz.',
  });
});

it('sunucu şeması kuruştan küçük tutarı ve geçersiz IBAN’ı reddeder', () => {
  const transfer = {
    recipient: { kind: 'IBAN', iban: 'TR180006200119000006672315' },
    recipientName: 'Ayşe Kaya',
    amount: 0.29,
    description: '',
  };
  expect(newTransferSchema.safeParse(transfer).success).toBe(true);
  expect(newTransferSchema.safeParse({ ...transfer, amount: 0.295 }).success).toBe(false);
  expect(
    newTransferSchema.safeParse({ ...transfer, recipient: { kind: 'IBAN', iban: 'TR19' } }).success,
  ).toBe(false);
});

it('para yükleme formu hesap ve tutar sınırı ister', () => {
  const schema = createTopUpSchema(1000);
  expect(schema.safeParse({ bankAccountId: 'acc_1', amount: 1000 }).success).toBe(true);
  expect(messagesOf(schema.safeParse({ bankAccountId: '', amount: 1000.01 }))).toMatchObject({
    amount: 'Tek seferde en fazla 1.000,00 TL girebilirsiniz.',
  });
});
