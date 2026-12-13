// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    overrides: [
      {
        files: ['tests/**/*.test.jsx'],
        languageOptions: {
          globals: {
            expect: 'readonly',
            jest: 'readonly',
            describe: 'readonly',
            it: 'readonly',
            test: 'readonly',
            beforeEach: 'readonly',
            afterEach: 'readonly',
            beforeAll: 'readonly',
            afterAll: 'readonly',
          },
        },
      },
    ],
  },
]);
