const express = require('express');
const { StatusCodes } = require('http-status-codes');

const cors = require('cors');

const { NotFoundError } = require('./common/errors');
const errorHandler = require('./middleware/errorHandler');
const config = require('./config');
const jsyaml = require('js-yaml');
const fs = require('fs');
const path = require('path');
const registerOpenAPIRoutes = require('./api/registerOpenAPIRoutes');
const http = require('http');
const { Server } = require('socket.io');
const registerRemoteDashboard = require('./realtime/remoteDashboard');

class Application {
    
    constructor({ dependencies }) {
        this.dependencies = dependencies;

        this.app = express();
        this.setupMiddleware();
        this.setupRoutes();
    }

    setupMiddleware() {
        this.app.disable('x-powered-by');
        this.app.use(cors());
        this.app.use(
            express.json({
                limit: '50mb',
            })
        );
        this.app.use(express.static('uploads'))

        this.app.use(
            express.urlencoded({
                extended: true,
                limit: '50mb',
                parameterLimit: 1000000,
            })
        );
    }

    setupRoutes() {
        const oasDoc = jsyaml.load(fs.readFileSync('api/openapi.yaml', 'utf8'));
        const webDist = path.resolve(__dirname, '../frontend/dist');
        this.app.use(express.static(webDist));
        this.app.get(['/', '/dashboard'], (req, res, next) => {
            const indexPath = path.join(webDist, 'index.html');
            if (fs.existsSync(indexPath)) {
                res.sendFile(indexPath);
                return;
            }
            next();
        });
        registerOpenAPIRoutes(this.app, oasDoc, this.dependencies);

        this.app.get('/health', (req, res) => {
            console.log('health')
            res.status(StatusCodes.OK).end('OK');
        });

        this.app.use((req, res, next) => {
            next(new NotFoundError('No endpoint here'));
        });

        this.app.use(errorHandler);
    }

    async start() {
        await this.dependencies.connectMongo();

        const server = http.createServer(this.app);
        const io = new Server(server, {
            cors: { origin: true, credentials: true },
        });
        registerRemoteDashboard(io);
        server.listen(config.port, '0.0.0.0', () => {
            console.log('Listening on', config.port);
        });
        this.server = server;
    }

    get expressApp() {
        return this.app;
    }
}

module.exports = Application;
