const { Schema, model } = require('mongoose');

const GoalSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    targetValue: {
        type: Number,
        required: true,
    },
    targetDate: {
        type: String,
        required: true,
    },
    currentValue: {
        type: Number,
        required: true,
        default: 0,
    },
});

const Goal = model('Goal', GoalSchema);
module.exports = Goal;