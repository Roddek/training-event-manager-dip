const { parseEnvNumber } = require('./common/utils');

module.exports.mongoUri = process.env.MONGO_URI;

module.exports.port = parseEnvNumber('PORT', 3000);
module.exports.host = process.env.HOST || '0.0.0.0';

module.exports.isProd = process.env.NODE_ENV === 'production';

module.exports.tokenSecret = process.env.TOKEN_SECRET

module.exports.saltRounds = 10

module.exports.openAIApiKey = process.env.OPEN_API_KEY