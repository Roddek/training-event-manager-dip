const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');

function configureModels(mongoose) {
    return { Sample, User, Tag, Event, mongoose };
}

module.exports = configureModels;
