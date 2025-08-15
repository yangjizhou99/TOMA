import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // change: 从环境变量读取 baseURL，默认 localhost:3000
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000',
  },
  // change: 配置 HTML 报告输出
  reporter: [['html', { open: 'never' }]],
  // change: 只匹配e2e测试文件
  testMatch: '**/tests/e2e/**/*.spec.ts',
});
