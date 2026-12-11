import { defineConfig } from 'oxlint';
export default defineConfig({
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc'],
    categories: {
        correctness: 'error'
    },
    options: {
        typeAware: true
    },
    ignorePatterns: [
        '**/node_modules/**',
        '**/.venv/**',
        '**/venv/**',
        '**/vendor/**',
        '**/dist/**',
        '**/build/**',
        '**/out/**',
        '**/.output/**',
        '**/coverage/**',
        '**/__pycache__/**',
        '**/.pytest_cache/**',
        '**/.mypy_cache/**',
        '**/.ruff_cache/**',
        '**/.expo/**',
        '**/.next/**',
        '**/.turbo/**',
        '**/.ruby-lsp/**',
        '**/.terraform/**',
        '**/.vercel/**',
        '**/.git/**'
    ]
});
