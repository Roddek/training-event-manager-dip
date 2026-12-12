const { defineConfig, devices } = require('@playwright/test');

const backendPort = 3100;
const dashboardPort = 4173;

process.env.MONGO_URI = process.env.E2E_MONGO_URI || 'mongodb://127.0.0.1:27017/fitness_e2e';
process.env.PORT = String(backendPort);
process.env.ALLOWED_ORIGINS = `http://127.0.0.1:${dashboardPort}`;
process.env.VITE_API_URL = `http://127.0.0.1:${backendPort}`;
process.env.VITE_SOCKET_URL = `http://127.0.0.1:${backendPort}`;

module.exports = defineConfig({
    testDir: '.',
    testMatch: '**/*.spec.js',
    fullyParallel: false,
    workers: 1,
    retries: process.env.CI ? 2 : 0,
    reporter: 'list',
    globalSetup: require.resolve('./global-setup'),
    use: {
        baseURL: `http://127.0.0.1:${dashboardPort}`,
        trace: 'on-first-retry',
        ...devices['Desktop Chrome'],
    },
    webServer: [
        {
            command: 'node index.js',
            cwd: require('path').resolve(__dirname, '..', 'backend'),
            url: `http://127.0.0.1:${backendPort}/health`,
            timeout: 120000,
            reuseExistingServer: !process.env.CI,
            stdout: 'pipe',
            stderr: 'pipe',
        },
        {
            command: `npm run dev -- --host 127.0.0.1 --port ${dashboardPort}`,
            cwd: require('path').resolve(__dirname, '..', 'dashboard'),
            url: `http://127.0.0.1:${dashboardPort}`,
            timeout: 120000,
            reuseExistingServer: !process.env.CI,
            stdout: 'pipe',
            stderr: 'pipe',
        },
    ],
});
