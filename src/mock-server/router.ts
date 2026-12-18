import type { ChildInvitation } from '@/features/children';
import type { ApprovalDecision } from '@/features/transactions';
import type { CardCancelReason, PermissionUpdate } from '@/features/permissions';
import type { NewMoneyRequest, NewTransfer, TopUp } from '@/features/wallet';

import contract from './data/contract.json';
import { db } from './db';
import { addChild, listChildren, remindChild, removeChild } from './handlers/children';
import { cancelCard, getPermissions, savePermissions } from './handlers/permissions';
import { getReceipt, getWalletReceipt } from './handlers/receipts';
import { decideTransactions, getTransactions } from './handlers/transactions';
import { getWallet, sendAllowance } from './handlers/wallet';
import {
  cancelMoneyRequest,
  createMoneyRequest,
  getMoneyRequests,
  getTopUpOptions,
  getTransferOptions,
  payBill,
  sendTransfer,
  setCardFrozen,
  topUp,
} from './handlers/walletServices';
import { HttpError } from './HttpError';

interface Route {
  method: string;
  path: RegExp;
  handle: (id: string, body: unknown, subId: string) => unknown;
}

const routes: Route[] = [
  { method: 'get', path: /^\/onboarding$/, handle: () => db.onboarding },
  { method: 'get', path: /^\/wallet$/, handle: getWallet },
  { method: 'get', path: /^\/contract$/, handle: () => contract },
  {
    method: 'get',
    path: /^\/wallet\/transactions\/([^/]+)\/receipt$/,
    handle: getWalletReceipt,
  },
  { method: 'get', path: /^\/wallet\/top-up-options$/, handle: getTopUpOptions },
  { method: 'post', path: /^\/wallet\/top-ups$/, handle: (_, body) => topUp(body as TopUp) },
  { method: 'get', path: /^\/wallet\/transfer-options$/, handle: getTransferOptions },
  {
    method: 'post',
    path: /^\/wallet\/transfers$/,
    handle: (_, body) => sendTransfer(body as NewTransfer),
  },
  { method: 'get', path: /^\/wallet\/money-requests$/, handle: getMoneyRequests },
  {
    method: 'post',
    path: /^\/wallet\/money-requests$/,
    handle: (_, body) => createMoneyRequest(body as NewMoneyRequest),
  },
  { method: 'delete', path: /^\/wallet\/money-requests\/([^/]+)$/, handle: cancelMoneyRequest },
  { method: 'get', path: /^\/wallet\/bills$/, handle: () => db.walletServices.bills },
  { method: 'post', path: /^\/wallet\/bills\/([^/]+)\/payment$/, handle: payBill },
  { method: 'get', path: /^\/wallet\/cards$/, handle: () => db.walletServices.cards },
  {
    method: 'put',
    path: /^\/wallet\/cards\/([^/]+)$/,
    handle: (cardId, body) => setCardFrozen(cardId, (body as { isFrozen: boolean }).isFrozen),
  },
  {
    method: 'post',
    path: /^\/children\/([^/]+)\/allowances$/,
    handle: (childId, body) => sendAllowance(childId, (body as { amount: number }).amount),
  },
  { method: 'get', path: /^\/children$/, handle: listChildren },
  {
    method: 'post',
    path: /^\/children$/,
    handle: (_, body) => addChild(body as ChildInvitation),
  },
  { method: 'post', path: /^\/children\/([^/]+)\/reminders$/, handle: remindChild },
  { method: 'delete', path: /^\/children\/([^/]+)$/, handle: removeChild },
  { method: 'get', path: /^\/children\/([^/]+)\/transactions$/, handle: getTransactions },
  {
    method: 'post',
    path: /^\/children\/([^/]+)\/transactions\/decisions$/,
    handle: (childId, body) => {
      const { transactionIds, decision } = body as {
        transactionIds: string[];
        decision: ApprovalDecision;
      };
      return decideTransactions(childId, transactionIds, decision);
    },
  },
  {
    method: 'get',
    path: /^\/children\/([^/]+)\/transactions\/([^/]+)\/receipt$/,
    handle: (childId, _, transactionId) => getReceipt(childId, transactionId),
  },
  { method: 'get', path: /^\/children\/([^/]+)\/permissions$/, handle: getPermissions },
  {
    method: 'post',
    path: /^\/children\/([^/]+)\/cards\/([^/]+)\/cancellation$/,
    handle: (childId, body, cardId) =>
      cancelCard(childId, cardId, (body as { reason: CardCancelReason }).reason),
  },
  {
    method: 'put',
    path: /^\/children\/([^/]+)\/permissions$/,
    handle: (childId, body) => savePermissions(childId, body as PermissionUpdate),
  },
];

export function handleRequest(method: string, url: string, body: unknown): unknown {
  for (const route of routes) {
    const match = route.method === method ? route.path.exec(url) : null;
    if (match) return route.handle(match[1] ?? '', body, match[2] ?? '');
  }
  throw new HttpError(404, 'ROUTE_NOT_FOUND', 'İstenen kaynak bulunamadı.');
}
