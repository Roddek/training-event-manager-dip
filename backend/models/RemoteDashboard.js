const { Schema, model, models } = require('mongoose');

const RemoteChartSchema = new Schema(
    {
        instanceId: { type: String, required: true },
        chartType: { type: String, enum: ['bar', 'pie', 'muscle', 'fat'], required: true },
        title: { type: String, required: true },
        data: { type: Schema.Types.Mixed, default: {} },
        order: { type: Number, required: true },
    },
    { _id: false }
);

const RemoteDashboardSchema = new Schema(
    {
        _id: { type: String, default: 'default' },
        charts: { type: [RemoteChartSchema], default: [] },
    },
    { versionKey: false, timestamps: true }
);

module.exports =
    models.RemoteDashboard || model('RemoteDashboard', RemoteDashboardSchema);
