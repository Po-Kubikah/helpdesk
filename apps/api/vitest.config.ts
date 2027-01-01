import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC потрібен для декораторів із типами: без них NestJS не знає,
// що передати в конструктор
const plugins = [swc.vite({ module: { type: 'es6' } })];

export default defineConfig({
  test: {
    sequence: { shuffle: true }, // залежність між тестами виявиться сама
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/generated/**', 'src/cli/**'],
    },
    projects: [
      {
        plugins,
        extends: true,
        test: { name: 'unit', include: ['test/unit/**/*.spec.ts'] },
      },
      {
        plugins,
        extends: true,
        test: {
          name: 'http',
          include: ['test/http/**/*.spec.ts'],
          globalSetup: 'test/http/global-setup.ts',
          setupFiles: 'test/http/environment.ts',
          fileParallelism: false, // база одна на всі файли
        },
      },
    ],
  },
});
