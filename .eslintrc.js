module.exports = {
  env: {
    browser: true,
    es2021: true,
  },
  extends: ['prettier', 'plugin:prettier/recommended'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    sourceType: 'module',
  },
  plugins: ['simple-import-sort', 'prettier'],

  rules: {
    'global-require': 0,
    'prettier/prettier': ['error'],
    'no-use-before-define': 'off',
    'import/extensions': 0,
    'no-empty-pattern': 0,
    'import/prefer-default-export': 0,
    'import/no-unresolved': 0,
    'no-restricted-globals': 0,
    'no-console': ['warn', { allow: ['error'] }],
    'simple-import-sort/imports': [
      'error',
      {
        groups: [['^@'], ['^(react|redux)'], ['^'], ['^\\.']],
      },
    ],
    'padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: 'multiline-const', next: '*' },
      { blankLine: 'always', prev: '*', next: 'export' },
      { blankLine: 'always', prev: '*', next: 'break' },
      { blankLine: 'always', prev: 'for', next: '*' },
      { blankLine: 'always', prev: 'const', next: 'expression' },
      { blankLine: 'always', prev: 'expression', next: 'expression' },
    ],
  },
}
