export function validateAllowance(amount: number, balance: number): string | null {
  if (amount <= 0) return 'Göndermek istediğiniz tutarı girin.';
  if (amount > balance) return 'Bakiyeniz bu tutar için yeterli değil.';
  return null;
}
