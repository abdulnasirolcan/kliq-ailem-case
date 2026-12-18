export const roundToCents = (amount: number) => Math.round(amount * 100) / 100;

export const isMoneyAmount = (amount: number) =>
  Number.isFinite(amount) && amount > 0 && roundToCents(amount) === amount;
