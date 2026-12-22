// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // An HTML rule: apostrophes inside React Native <Text> are plain text, not markup.
    rules: { 'react/no-unescaped-entities': 'off' },
  },
]);
