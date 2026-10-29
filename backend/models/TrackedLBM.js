const { Schema, model } = require('mongoose');

const TrackedLBMSchema = new Schema({
    trackId: {
        type: Schema.Types.ObjectId,
        ref: 'Track',
        required: true,
        index: true,
    },
    lbm: {
        type: Number,
        required: true,
        min: 0,
    },
    date: {
        type: Date,
        required: true,
    },
});

const TrackedLBM = model('TrackedLBM', TrackedLBMSchema);
module.exports = TrackedLBM;
