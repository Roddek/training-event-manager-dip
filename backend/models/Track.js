const { Schema, model } = require('mongoose');

const TrackSchema = new Schema({
    chartType: {
        type: String,
        enum: ['bar', 'pie', 'muscle', 'fat', 'measurement'],
        required: true,
    },
    initialWeight: {
        type: Schema.Types.Double,
        default: null,
        min: 0,
    },
    initialBodyFatPct: {
        type: Schema.Types.Double,
        default: null,
        min: 0,
        max: 100,
    },
    startDate: {
        type: Date,
        default: null,
    },
}, { versionKey: false });

const Track = model('Track', TrackSchema);
module.exports = Track;
