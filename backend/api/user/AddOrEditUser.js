const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function AddOrEditUser({ models }) {
    return async function addOrEditUser({
        data: {
            age,
            height,
            weight,
            experienceLevel,
            currentBodyFatPct,
            activityLevel,
            dailyCalorieIntake,
            isMale,
            wrist,
            ankle,
        },
        req,
    }) {
        const existingUser = await models.User.findOne().sort({ _id: 1 });
        const user = existingUser ?? new models.User({});

        const goalInputs = {
            age,
            height,
            weight,
            experienceLevel,
            currentBodyFatPct,
            activityLevel,
            isMale,
            wrist,
            ankle,
        };
        const goalInputsChanged = Object.entries(goalInputs).some(
            ([field, value]) =>
                value !== undefined &&
                (!existingUser || value !== existingUser[field]),
        );

        if (age !== undefined) user.age = age;
        if (height !== undefined) user.height = height;
        if (weight !== undefined) user.weight = weight;
        if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
        if (currentBodyFatPct !== undefined) user.currentBodyFatPct = currentBodyFatPct;
        if (activityLevel !== undefined) user.activityLevel = activityLevel;
        if (dailyCalorieIntake !== undefined) user.dailyCalorieIntake = dailyCalorieIntake;
        if (isMale !== undefined) user.isMale = isMale;
        if (wrist !== undefined) user.wrist = wrist;
        if (ankle !== undefined) user.ankle = ankle;
        await user.save();
        if (goalInputsChanged) {
            await models.Goal.updateMany({}, { $set: { dateOfCalculation: null } });
        }
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = AddOrEditUser;
