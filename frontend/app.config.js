const fs = require('fs');
const path = require('path');

function readBackendBaseUrl() {
    if (typeof process.env.BACKEND_BASE_URL === 'string') {
        return process.env.BACKEND_BASE_URL.trim();
    }

    const envPath = path.join(__dirname, '.env');

    if (!fs.existsSync(envPath)) {
        return '';
    }

    const envFile = fs.readFileSync(envPath, 'utf8');
    const line = envFile
        .split(/\r?\n/)
        .find((entry) => /^\s*BACKEND_BASE_URL\s*=/.test(entry));

    if (!line) {
        return '';
    }

    return line
        .replace(/^\s*BACKEND_BASE_URL\s*=\s*/, '')
        .trim()
        .replace(/^(['"])(.*)\1$/, '$2');
}

module.exports = ({ config }) => ({
    ...config,
    extra: {
        ...(config.extra || {}),
        BACKEND_BASE_URL: readBackendBaseUrl(),
    },
});