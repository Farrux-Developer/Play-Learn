import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'dev-dist/**', 'node_modules/**', '.playwright-cli/**', 'docs/**', 'public/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'scripts/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
  {
    files: ['src/games/*/engine.ts', 'src/engine/algo.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: ['preact', 'preact/*', '@preact/*', 'react', 'react-*'],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'window', message: 'Pure engine modules must stay DOM-free.' },
        { name: 'document', message: 'Pure engine modules must stay DOM-free.' },
        { name: 'localStorage', message: 'Pure engine modules must stay storage-free.' },
      ],
    },
  }
);
