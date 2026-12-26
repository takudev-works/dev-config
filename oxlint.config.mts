import { defineConfig } from 'oxlint';
import base from './dist/oxlint.mjs';

export default defineConfig({
  extends: [base],
  ignorePatterns: base.ignorePatterns ?? []
});
