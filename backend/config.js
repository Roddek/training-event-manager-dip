const { parseEnvNumber } = require('./common/utils');

module.exports.mongoUri = process.env.MONGO_URI;

module.exports.port = parseEnvNumber('PORT', 3000);

module.exports.isProd = process.env.NODE_ENV === 'production';

module.exports.saltRounds = 10