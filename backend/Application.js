const express = require('express');
const { StatusCodes } = require('http-status-codes');

const cors = require('cors');

const { NotFoundError } = require('./common/errors');
const errorHandler = require('./middleware/errorHandler');
const config = require('./config');
const jsyaml = require('js-yaml');
const fs = require('fs');
const registerOpenAPIRoutes = require('./api/registerOpenAPIRoutes');
const http = require('http');
const { Server } = require('socket.io');

class Application {
    
    constructor({ dependencies }) {
        this.dependencies = dependencies;

        this.app = express();
        this.httpServer = http.createServer(this.app);
        this.io = new Server(this.httpServer, {
            cors: { origin: process.env.ALLOWED_ORIGINS?.split(',').map((item) => item.trim()) || '*' },
        });
        this.app.set('io', this.io);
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

        this.httpServer.listen(config.port, () => {
            console.log('Listening on', config.port);
        });
    }

    get expressApp() {
        return this.app;
    }
}

module.exports = Application;
