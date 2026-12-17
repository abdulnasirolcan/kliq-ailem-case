const lowercaseWords = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de']);

export const toTitleCase = (text: string): string =>
  text
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map((word, index) =>
      index > 0 && lowercaseWords.has(word)
        ? word
        : word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1),
    )
    .join(' ');
