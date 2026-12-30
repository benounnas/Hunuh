const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ['dist/**', 'web-build/**', 'node_modules/**', 'src/screens/**', 'src/figma/assets.ts', 'src/design/tokens.ts', 'src/figma/specs/**'],
    },
]);
