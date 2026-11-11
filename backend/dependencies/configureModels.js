const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');
const TrackedLBM = require('../models/TrackedLBM');
const TrackedFatMass = require('../models/TrackedFatMass');
const RemoteDashboard = require('../models/RemoteDashboard');

function configureModels(mongoose) {
    return {
        Sample,
        User,
        Tag,
        Event,
        Goal,
        Track,
        TrackedLBM,
        TrackedFatMass,
        RemoteDashboard,
        mongoose,
    };
}

module.exports = configureModels;
