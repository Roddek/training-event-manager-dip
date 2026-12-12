const { Schema, model } = require('mongoose');
const { TRACKED_DATA_TYPES } = require('./TrackedData');

const TrackDataSeriesSchema = new Schema({
    trackId: {
        type: Schema.Types.ObjectId,
        ref: 'Track',
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: TRACKED_DATA_TYPES,
        required: true,
    },
    color: {
        type: String,
        required: true,
        default: '#2563eb',
    },
}, { versionKey: false });

TrackDataSeriesSchema.index({ trackId: 1, type: 1 }, { unique: true });

module.exports = model('TrackDataSeries', TrackDataSeriesSchema);
