import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist/**', '.prerender/**', 'test-results/**', 'playwright-report/**', 'projects/Projeto-Padaria/**', 'public/projects/padaria/_next/**', 'uploads/**', '**/*.local/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}', 'projects/{padaria,odontoflow}/**/*.{ts,tsx}'], languageOptions: { globals: globals.browser }, plugins: { 'react-hooks': hooks }, rules: hooks.configs.recommended.rules },
  { files: ['scripts/**/*.mjs', 'playwright.config.mjs', 'tests/**/*.mjs'], languageOptions: { globals: globals.node } },
]
