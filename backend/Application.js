const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { StatusCodes } = require('http-status-codes');

const cors = require('cors');

const { NotFoundError } = require('./common/errors');
const errorHandler = require('./middleware/errorHandler');
const config = require('./config');
const jsyaml = require('js-yaml');
const fs = require('fs');
const registerOpenAPIRoutes = require('./api/registerOpenAPIRoutes');
const { createRemoteDashboard } = require('./remoteDashboard');

class Application {
    
    constructor({ dependencies }) {
        this.dependencies = dependencies;

        this.app = express();
        this.httpServer = http.createServer(this.app);
        this.io = new Server(this.httpServer, {
            cors: { origin: true },
        });
        this.remoteDashboard = createRemoteDashboard({ models: dependencies.models });
        this.setupMiddleware();
        this.setupRoutes();
        this.setupRemoteDashboard();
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
        this.app.use('/dashboard', express.static(path.join(__dirname, 'public', 'dashboard')));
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

    setupRemoteDashboard() {
        const emitState = async (socket) => {
            socket.emit('remoteDashboard:state', await this.remoteDashboard.getDashboard());
        };

        this.io.on('connection', (socket) => {
            emitState(socket).catch((error) => socket.emit('remoteDashboard:error', error.message));

            const handle = (operation) => async (payload, acknowledge) => {
                try {
                    const state = await operation(payload);
                    this.io.emit('remoteDashboard:state', state);
                    if (typeof acknowledge === 'function') {
                        acknowledge({ ok: true, state });
                    }
                } catch (error) {
                    if (typeof acknowledge === 'function') {
                        acknowledge({ ok: false, error: error.message });
                    }
                    socket.emit('remoteDashboard:error', error.message);
                }
            };

            socket.on('remoteDashboard:requestState', () =>
                emitState(socket).catch((error) =>
                    socket.emit('remoteDashboard:error', error.message),
                ),
            );
            socket.on(
                'remoteDashboard:addChart',
                handle((payload) => this.remoteDashboard.addChart(payload)),
            );
            socket.on(
                'remoteDashboard:updateChart',
                handle((payload) => this.remoteDashboard.updateChart(payload)),
            );
            socket.on(
                'remoteDashboard:removeChart',
                handle((payload) => this.remoteDashboard.removeChart(payload)),
            );
            socket.on(
                'remoteDashboard:reorderCharts',
                handle((payload) => this.remoteDashboard.reorderCharts(payload)),
            );
        });
    }

    async start() {
        await this.dependencies.connectMongo();

        this.httpServer.listen(config.port, config.host, () => {
            console.log('Listening on', `${config.host}:${config.port}`);
        });
    }

    get expressApp() {
        return this.app;
    }
}

module.exports = Application;
