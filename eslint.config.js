const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');
const { defineConfig } = require('eslint/config');

const featureInternals = {
  group: ['@/features/*/*'],
  message: "Özellikler yalnızca index.ts'leri üzerinden kullanılabilir.",
};

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['.expo/*', 'dist/*'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': ['error', { patterns: [featureInternals] }],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            featureInternals,
            { group: ['@/app/*', '@/mock-server'], message: 'Özellikler üst katmanı bilmez.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app/*', '@/features/*', '@/mock-server'],
              message: 'shared kimseye bağlı değildir.',
            },
          ],
        },
      ],
    },
  },
]);
