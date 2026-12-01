const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function CreateUser({ models }) {
    return async function createUser({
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
        const user = new models.User({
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
        });

        await user.save();
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = CreateUser;