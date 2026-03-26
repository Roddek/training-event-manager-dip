const mongoose = require('mongoose');
const config = require('../config');

async function connectMongo() {
	if (!config.mongoUri) {
		throw new Error('Missing MONGO_URI environment variable');
	}

	if (mongoose.connection.readyState === 1) {
		return mongoose.connection;
	}

	await mongoose.connect(config.mongoUri);
	return mongoose.connection;
}

async function disconnectMongo() {
	if (mongoose.connection.readyState !== 0) {
		await mongoose.disconnect();
	}
}

module.exports = {
	mongoose,
	connectMongo,
	disconnectMongo,
};
