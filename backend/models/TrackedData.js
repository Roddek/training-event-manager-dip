const { Schema, model } = require('mongoose');

const TRACKED_DATA_TYPES = [
    'bodyFatPct',
    'musclePct',
    'BMI',
    'RM',
    'weight',
    'visceral',
    'lbm',
    'fatMass',
];

const TrackedDataSchema = new Schema({
    seriesId: {
        type: Schema.Types.ObjectId,
        ref: 'TrackDataSeries',
        required: true,
        index: true,
    },
    value: {
        type: Schema.Types.Double,
        required: true,
        min: 0,
    },
    date: {
        type: Date,
        required: true,
    },
}, { versionKey: false });

const TrackedData = model('TrackedData', TrackedDataSchema);
module.exports = TrackedData;
module.exports.TRACKED_DATA_TYPES = TRACKED_DATA_TYPES;
