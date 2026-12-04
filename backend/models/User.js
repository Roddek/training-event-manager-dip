const { Schema, model, models } = require('mongoose');

const UserSchema = new Schema({
    age: {
        type: Number,
    },
    height: {
        type: Schema.Types.Double,
    },
    weight: {
        type: Schema.Types.Double,
    },
    // Optional profile fields used by goal validation formulas
    // Weight-loss formula inputs
    currentBodyFatPct: {
        type: Schema.Types.Double,
    },
    activityLevel: {
        type: Schema.Types.Double,
    },
    dailyCalorieIntake: {
        type: Schema.Types.Double,
    },
    isMale: {
        type: Boolean,
        default: true,
    },
    // Muscle-gain (genetic potential) formula inputs
    wrist: {
        type: Schema.Types.Double,
    },
    ankle: {
        type: Schema.Types.Double,
    },
    // Optional targets (used by muscle-gain checks)
    targetWeight: {
        type: Schema.Types.Double,
    },
    targetBodyFatPct: {
        type: Schema.Types.Double,
    },
    experienceLevel: {
        type: Number,
    },
}, { versionKey: false });

const Users = model('Users', UserSchema);

module.exports = Users;
