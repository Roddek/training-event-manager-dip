const { mongoose, connectMongo, disconnectMongo } = require('../models/mongoose');
const configureOperations = require('./configureOperations');

const configureModels = require('./configureModels');
const configureServices = require('./configureServices');
const configureMiddleware = require('./configureMiddleware');

const models = configureModels(mongoose);
const services = configureServices();
const operations = configureOperations({ models, services });
const middleware = configureMiddleware({ models, services });

module.exports = {
    connectMongo,
    disconnectMongo,
    models,
    operations,
    services,
    middleware,
};
