export type HomeActionKey =
  | 'western-union'
  | 'fast'
  | 'family'
  | 'qr'
  | 'top-up'
  | 'send'
  | 'request'
  | 'pay'
  | 'faq'
  | 'support'
  | 'notifications';

export interface HomeAction {
  key: HomeActionKey;
  title: string;
}
