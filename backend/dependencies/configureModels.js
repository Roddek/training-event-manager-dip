const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');
const TrackedLBM = require('../models/TrackedLBM');

function configureModels(mongoose) {
    return { Sample, User, Tag, Event, Goal, Track, TrackedLBM, mongoose };
}

module.exports = configureModels;
