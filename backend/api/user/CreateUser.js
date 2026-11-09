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

        return {
            status: 'success',
        };
    };
}

module.exports = CreateUser;