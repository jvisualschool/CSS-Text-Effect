import { defineConfig } from 'vite';

export default defineConfig({
    base: '/TEXT100/', // 배포 경로
    build: {
        outDir: 'dist',
    }
});
