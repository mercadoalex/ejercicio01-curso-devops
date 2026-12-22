const js = require('@eslint/js');
const globals = require('globals');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const prettier = require('eslint-config-prettier');

module.exports = tseslint.config(
  { ignores: ['dist/', 'node_modules/', '.angular/', 'playwright-report/', 'test-results/'] },
  {
    files: ['server/**/*.js', 'test/**/*.js', 'e2e/**/*.js', 'eslint.config.js', 'playwright.config.js'],
    extends: [js.configs.recommended],
    languageOptions: { sourceType: 'commonjs', globals: globals.node }
  },
  {
    files: ['projects/**/*.ts'],
    extends: [...tseslint.configs.strict, ...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': 'off',
      '@angular-eslint/component-selector': 'off',
      eqeqeq: 'error',
      'no-console': ['warn', { allow: ['error'] }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      // Las clases de Angular pueden ir vacías (decoradores) y usan inject().
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }]
    }
  },
  {
    files: ['projects/**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility]
  },
  prettier
);
