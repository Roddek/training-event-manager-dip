const User = require('../models/User');
const Tag = require('../models/Tag');
const Event = require('../models/Event');
const Goal = require('../models/Goal');
const Track = require('../models/Track');
const TrackedData = require('../models/TrackedData');
const TrackDataSeries = require('../models/TrackDataSeries');
const RemoteDashboardChart = require('../models/RemoteDashboardChart');

function configureModels(mongoose) {
    return {
        User,
        Tag,
        Event,
        Goal,
        Track,
        TrackedData,
        TrackDataSeries,
        RemoteDashboardChart,
        mongoose,
    };
}

module.exports = configureModels;
