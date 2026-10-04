const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');

function configureModels(mongoose) {
    return { Sample, User, Tag, Event, Goal, Track, mongoose };
}

module.exports = configureModels;
