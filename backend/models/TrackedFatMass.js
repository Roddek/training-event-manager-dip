const { Schema, model } = require('mongoose');

const TrackedFatMassSchema = new Schema({
    trackId: {
        type: Schema.Types.ObjectId,
        ref: 'Track',
        required: true,
        index: true,
    },
    fatMassKg: {
        type: Number,
        required: true,
        min: 0,
    },
    date: {
        type: Date,
        required: true,
    },
});

const TrackedFatMass = model('TrackedFatMass', TrackedFatMassSchema);
module.exports = TrackedFatMass;
