const { Schema, model, models } = require('mongoose');

const SampleSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
        },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

const Sample = models.Sample || model('Sample', SampleSchema);

module.exports = Sample;
