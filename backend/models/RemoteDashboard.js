const { Schema, model } = require('mongoose');

const RemoteChartSchema = new Schema(
    {
        instanceId: { type: String, required: true },
        chartType: { type: String, enum: ['bar', 'pie', 'muscle', 'fat'], required: true },
        title: { type: String, required: true, maxlength: 120 },
        data: { type: [Schema.Types.Mixed], default: [] },
        config: { type: Schema.Types.Mixed, default: {} },
        position: { order: { type: Number, required: true } },
    },
    { _id: false },
);

const RemoteDashboardSchema = new Schema(
    {
        key: { type: String, unique: true, required: true },
        charts: { type: [RemoteChartSchema], default: [] },
    },
    { timestamps: true },
);

module.exports = model('RemoteDashboard', RemoteDashboardSchema);
