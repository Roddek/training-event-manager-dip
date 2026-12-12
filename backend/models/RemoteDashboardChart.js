const { Schema, model } = require('mongoose');

const RemoteDashboardChartSchema = new Schema({
    trackId: {
        type: Schema.Types.ObjectId,
        ref: 'Track',
        required: true,
        unique: true,
    },
    order: {
        type: Number,
        required: true,
        min: 0,
        index: true,
    },
}, { versionKey: false });

module.exports = model('RemoteDashboardChart', RemoteDashboardChartSchema);
