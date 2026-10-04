const { Schema, model } = require('mongoose');

const TrackSchema = new Schema({
    chartType: {
        type: String,
        enum: ['bar', 'pie', 'muscle', 'fat'],
        required: true,
    },
});

const Track = model('Track', TrackSchema);
module.exports = Track;
