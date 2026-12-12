const mongoose = require('../backend/node_modules/mongoose');

module.exports = async function globalSetup() {
    await mongoose.connect(process.env.MONGO_URI);
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
    await mongoose.disconnect();
    return async () => {
        await mongoose.connect(process.env.MONGO_URI);
        const remainingCollections = await mongoose.connection.db.collections();
        await Promise.all(remainingCollections.map((collection) => collection.deleteMany({})));
        await mongoose.disconnect();
    };
};
