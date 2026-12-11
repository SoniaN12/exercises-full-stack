
import js from '@eslint/js'
import globals from 'globals'
import stylistic from '@stylistic/eslint-plugin'

export default [
  {
    ignores: ['dist/**', 'node_modules/**']
  },

  js.configs.recommended,

  {
    files: ['**/*.js'],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: globals.node
    }
  },

  {
    files: ['**/*.{js,mjs}'],

    plugins: {
      '@stylistic': stylistic
    },

    rules: {
      '@stylistic/indent': ['error', 2],

      '@stylistic/linebreak-style': [
        'error', 'unix'
      ],

      '@stylistic/quotes': [
        'error', 'single'
      ],

      '@stylistic/semi': [
        'error', 'never'
      ],


      eqeqeq: 'error',

      'no-trailing-spaces': 'off',

      '@stylistic/no-trailing-spaces': 'error',

      '@stylistic/object-curly-spacing': [
        'error', 'always'
      ],

      '@stylistic/arrow-spacing': [
        'error',
        { before: true, after: true }
      ],

      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' }
      ]
    }
  }
]
