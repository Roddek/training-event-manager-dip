const { Schema, model, models } = require('mongoose');

const UserSchema = new Schema({
    age: {
        type: Number,
        allowNull: true,
    },
    height: {
        type: Number,
        allowNull: true,
    },
    weight: {
        type: Number,
        allowNull: true,
    },
    // Optional profile fields used by goal validation formulas
    // Weight-loss formula inputs
    currentBodyFatPct: {
        type: Number,
        allowNull: true,
    },
    activityLevel: {
        type: Number,
        allowNull: true,
    },
    dailyCalorieIntake: {
        type: Number,
        allowNull: true,
    },
    isMale: {
        type: Boolean,
        default: true,
    },
    // Muscle-gain (genetic potential) formula inputs
    wrist: {
        type: Number,
        allowNull: true,
    },
    ankle: {
        type: Number,
        allowNull: true,
    },
    // Optional targets (used by muscle-gain checks)
    targetWeight: {
        type: Number,
        allowNull: true,
    },
    targetBodyFatPct: {
        type: Number,
        allowNull: true,
    },
    experienceLevel: {
        type: Number,
        allowNull: true,
    },
});

const Users = model('Users', UserSchema);

module.exports = Users;
