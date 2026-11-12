const { Schema, model } = require('mongoose');

const TrackColorSchema = new Schema({
    color: {
        type: String,
        required: true,
    },
});

const TrackColor = model('TrackColor', TrackColorSchema);
module.exports = TrackColor;
