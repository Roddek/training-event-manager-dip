const fs = require('fs');
const path = require('path');

function readBackendBaseUrl() {
    const envPath = path.join(process.cwd(), '.env');
    const envFile = fs.readFileSync(envPath, 'utf8');
    const line = envFile
        .split(/\r?\n/)
        .find((entry) => entry.startsWith('BACKEND_BASE_URL='));

    return line?.slice('BACKEND_BASE_URL='.length).trim() || '';
}

module.exports = {
    expo: {
        name: 'frontend',
        slug: 'frontend',
        extra: {
            BACKEND_BASE_URL: readBackendBaseUrl(),
        },
    },
};
