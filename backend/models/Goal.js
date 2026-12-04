const { Schema, model } = require('mongoose');

const GoalSchema = new Schema({
    type: {
        type: String,
        required: true,
        default: 'WEIGHT_LOSS',
    },
    name: {
        type: String,
        required: true,
    },
    targetValue: {
        type: Schema.Types.Double,
        default: 0,
    },
    targetValue2: {
        type: Schema.Types.Double,
        default: 0,
    },
    targetDate: {
        type: String,
        default: '',
    },
    currentValue: {
        type: Schema.Types.Double,
        required: true,
        default: 0,
    },
    message: {
        type: String,
        default: null,
    },
    isRealistic: {
        type: Boolean,
        default: null,
    },
    etaAdditionalInfo: {
        type: String,
        default: null,
    },
    etaExplanation: {
        type: String,
        default: null,
    },
    dateOfCalculation: {
        type: String,
        default: null,
    },
}, { versionKey: false });

const Goal = model('Goal', GoalSchema);
module.exports = Goal;