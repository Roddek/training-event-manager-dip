const { Schema, model } = require('mongoose');

const TrackSchema = new Schema({
    chartType: {
        type: String,
        enum: ['bar', 'pie', 'muscle', 'fat', 'measurement'],
        required: true,
    },
    initialLBM: {
        type: Number,
        default: null,
        min: 0,
    },
    startDate: {
        type: Date,
        default: null,
    },
});

const Track = model('Track', TrackSchema);
module.exports = Track;
