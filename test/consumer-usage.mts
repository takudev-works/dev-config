import { defineConfig } from 'vitest/config';
import { defineConfig as defineOxlintConfig } from 'oxlint';
import markdownlintBase from '../dist/markdownlint-cli2.mjs';
import oxlintBase from '../dist/oxlint.mjs';
import { coverage } from '../dist/vitest.config.mjs';

export const vitestConfig = defineConfig({
  test: {
    coverage: { ...coverage, exclude: [...coverage.exclude, 'src/routeTree.gen.ts'] }
  }
});

export const oxlintConfig = defineOxlintConfig({
  extends: [oxlintBase],
  ignorePatterns: [...(oxlintBase.ignorePatterns ?? []), 'python/**']
});

export const markdownlintConfig = {
  ...markdownlintBase,
  ignores: [...markdownlintBase.ignores, 'python/reference/**']
};
