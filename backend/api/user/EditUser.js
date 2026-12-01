const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function EditUser({ models }) {
    return async function editUser({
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
            targetWeight,
            targetBodyFatPct,
        },
        req,
    }) {
        const user = await models.User.findOne().sort({ _id: 1 });

        if (!user) {
            return {};
        }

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
        if (targetWeight !== undefined) user.targetWeight = targetWeight;
        if (targetBodyFatPct !== undefined) user.targetBodyFatPct = targetBodyFatPct;
        await user.save();
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = EditUser;
