const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');
const TrackedLBM = require('../models/TrackedLBM');
const TrackedFatMass = require('../models/TrackedFatMass');

function configureModels(mongoose) {
    return { Sample, User, Tag, Event, Goal, Track, TrackedLBM, TrackedFatMass, mongoose };
}

module.exports = configureModels;
