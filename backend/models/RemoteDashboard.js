const { Schema, model } = require('mongoose');

const RemoteDashboardSchema = new Schema(
    {
        key: { type: String, unique: true, required: true },
        charts: [
            {
                trackId: { type: Schema.Types.ObjectId, ref: 'Track', required: true },
                order: { type: Number, required: true, min: 0 },
            },
        ],
    },
    { timestamps: true },
);

module.exports = model('RemoteDashboard', RemoteDashboardSchema);
