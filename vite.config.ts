import { defineConfig } from 'vite';

export default defineConfig({
    base: '/CSS/', // 배포 경로
    build: {
        outDir: 'dist',
    }
});
