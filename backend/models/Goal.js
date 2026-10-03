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
        type: Number,
        default: 0,
    },
    targetValue2: {
        type: Number,
        default: 0,
    },
    targetDate: {
        type: String,
        default: '',
    },
    currentValue: {
        type: Number,
        required: true,
        default: 0,
    },
    params: {
        type: Schema.Types.Mixed,
        default: {},
    },
    eta: {
        type: Schema.Types.Mixed,
        default: null,
    },
    dateOfCalculation: {
        type: String,
        default: null,
    },
});

const Goal = model('Goal', GoalSchema);
module.exports = Goal;