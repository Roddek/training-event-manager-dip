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
    trackId: {
        type: Schema.Types.ObjectId,
        ref: 'Track',
        required: true,
        index: true,
    },
    value: {
        type: Number,
        required: true,
        min: 0,
    },
    type: {
        type: String,
        enum: TRACKED_DATA_TYPES,
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    colorId: {
        type: Schema.Types.ObjectId,
        ref: 'TrackColor',
        default: null,
    },
});

const TrackedData = model('TrackedData', TrackedDataSchema);
module.exports = TrackedData;
module.exports.TRACKED_DATA_TYPES = TRACKED_DATA_TYPES;
