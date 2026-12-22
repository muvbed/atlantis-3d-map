import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier';

export default defineConfig([
    globalIgnores(['dist/**']),
    {
        files: ['**/*.{ts,tsx,js,jsx}'],
        extends: [js.configs.recommended],
    },
    ...nextCoreWebVitals,
    ...nextTypescript,
    {
        files: ['**/*.{ts,tsx,js,jsx}'],
        extends: [prettierConfig],
        rules: {
            '@typescript-eslint/no-unused-vars': 'error',
            '@typescript-eslint/no-unused-expressions': 'error',
        },
    },
    {
        files: ['**/*.{ts,tsx,js,jsx,mjs,cjs}'],
        rules: {
            'padding-line-between-statements': [
                'error',
                {
                    blankLine: 'always',
                    prev: '*',
                    next: [
                        'return',
                        'if',
                        'for',
                        'while',
                        'do',
                        'switch',
                        'try',
                        'function',
                    ],
                },
                {
                    blankLine: 'always',
                    prev: [
                        'if',
                        'for',
                        'while',
                        'do',
                        'switch',
                        'try',
                        'function',
                    ],
                    next: '*',
                },
                {
                    blankLine: 'always',
                    prev: ['const', 'let', 'var'],
                    next: '*',
                },
                {
                    blankLine: 'any',
                    prev: ['const', 'let', 'var'],
                    next: ['const', 'let', 'var'],
                },
            ],
        },
    },
    {
        files: ['**/*.cjs'],
        rules: {
            '@typescript-eslint/no-require-imports': 'off',
        },
    },
]);
