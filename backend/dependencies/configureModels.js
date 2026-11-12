const Sample = require('../models/Sample');
const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');
const TrackedData = require('../models/TrackedData');
const TrackColor = require('../models/TrackColor');
const RemoteDashboard = require('../models/RemoteDashboard');

function configureModels(mongoose) {
    return { Sample, User, Tag, Event, Goal, Track, TrackedData, TrackColor, RemoteDashboard, mongoose };
}

module.exports = configureModels;
