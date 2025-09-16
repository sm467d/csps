import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['core/tests/**/*.{test,spec}.{ts,tsx}'],
        exclude: ['node_modules', 'dist', 'core/tests/fixtures'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            exclude: [
                'node_modules/',
                'core/tests/',
                '*.config.ts',
                '*.config.js',
            ],
        },
        testTimeout: 10000,
        setupFiles: ['./core/tests/utils/setup.ts'],
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './core'),
            '@tests': path.resolve(__dirname, './core/tests'),
            '@models': path.resolve(__dirname, './core/models'),
            '@engine': path.resolve(__dirname, './core/engine'),
        },
    },
});
//# sourceMappingURL=vitest.config.js.map