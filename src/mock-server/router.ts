import type { ChildInvitation } from '@/features/children';
import type { ApprovalDecision } from '@/features/transactions';
import type { PermissionValues } from '@/features/permissions';

import { db } from './db';
import { addChild, listChildren, remindChild, removeChild } from './handlers/children';
import { getPermissions, savePermissions } from './handlers/permissions';
import { decideTransactions, getTransactions } from './handlers/transactions';
import { getWallet, sendAllowance } from './handlers/wallet';
import { HttpError } from './HttpError';

interface Route {
  method: string;
  path: RegExp;
  handle: (id: string, body: unknown) => unknown;
}

const routes: Route[] = [
  { method: 'get', path: /^\/onboarding$/, handle: () => db.onboarding },
  { method: 'get', path: /^\/wallet$/, handle: getWallet },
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
  { method: 'get', path: /^\/children\/([^/]+)\/permissions$/, handle: getPermissions },
  {
    method: 'put',
    path: /^\/children\/([^/]+)\/permissions$/,
    handle: (childId, body) => savePermissions(childId, body as PermissionValues),
  },
];

export function handleRequest(method: string, url: string, body: unknown): unknown {
  for (const route of routes) {
    const match = route.method === method ? route.path.exec(url) : null;
    if (match) return route.handle(match[1] ?? '', body);
  }
  throw new HttpError(404, 'ROUTE_NOT_FOUND', 'İstenen kaynak bulunamadı.');
}
