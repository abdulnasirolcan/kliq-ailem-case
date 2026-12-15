export function getInitials(fullName: string): string {
  const names = fullName.trim().split(/\s+/);
  const first = names[0] ?? '';
  const last = names.length > 1 ? (names[names.length - 1] ?? '') : '';
  return (first.charAt(0) + last.charAt(0)).toLocaleUpperCase('tr-TR');
}
