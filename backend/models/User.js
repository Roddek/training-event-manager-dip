const { Schema, model, models } = require('mongoose');

const UserSchema = new Schema({
    age: {
        type: Number,
        allowNull: true,
    },
    heightCm: {
        type: Number,
        allowNull: true,
    },
    weightKg: {
        type: Number,
        allowNull: true,
    },
    // Optional profile fields used by goal validation formulas
    // Weight-loss formula inputs
    bodyFatPct: {
        type: Number,
        allowNull: true,
    },
    activityLevel: {
        type: Number,
        allowNull: true,
    },
    isMale: {
        type: Boolean,
        default: true,
    },
    // Muscle-gain (genetic potential) formula inputs
    wristCm: {
        type: Number,
        allowNull: true,
    },
    ankleCm: {
        type: Number,
        allowNull: true,
    },
    // Optional targets (used by muscle-gain checks)
    targetWeightKg: {
        type: Number,
        allowNull: true,
    },
    targetBodyFatPct: {
        type: Number,
        allowNull: true,
    },
    experienceAge: {
        type: Number,
        allowNull: true,
    },
});

const Users = model('Users', UserSchema);

module.exports = Users;
