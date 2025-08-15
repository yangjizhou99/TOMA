import { spawn } from 'child_process';
import fs from 'fs';
import { join } from 'path';
import http from 'http';

const artifactsDir = join(process.cwd(), 'artifacts');
const port = process.env.PORT || 3000;
const baseURL = `http://localhost:${port}`;

// change: 创建 artifacts 目录
try {
  await fs.promises.mkdir(artifactsDir, { recursive: true });
} catch (err) {
  console.error('Failed to create artifacts directory:', err);
  process.exit(1);
}

// change: 启动 dev 服务器
const devServer = spawn('pnpm', ['dev'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, PORT: port.toString() }
});

// change: 监听服务器就绪
async function waitForServerReady() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`Server did not start within 60 seconds`));
    }, 60000);

    const checkServer = () => {
      http.get(baseURL, (res) => {
        if (res.statusCode === 200) {
          clearTimeout(timeout);
          resolve();
        } else {
          setTimeout(checkServer, 1000);
        }
      }).on('error', () => {
        setTimeout(checkServer, 1000);
      });
    };

    checkServer();
  });
}

try {
  // change: 等待服务器就绪
  await waitForServerReady();
  console.log('Dev server is ready');

  // change: 运行 Playwright 测试
  const playwright = spawn('npx', ['playwright', 'test', '--reporter=html', '--trace=on'], {
    stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_BASE_URL: baseURL }
  });

  const playwrightExitCode = await new Promise(resolve => {
    playwright.on('exit', resolve);
  });

  if (playwrightExitCode !== 0) {
    process.exit(playwrightExitCode);
  }

} catch (err) {
  console.error('Smoke test failed:', err);
  process.exit(1);
} finally {
  devServer.kill();
}
