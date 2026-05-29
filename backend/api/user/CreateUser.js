function CreateUser({ models }) {
    return async function createUser({
        data: {
            age,
            height,
            weight,
            experienceAge,
            currentBodyFatPct,
            activityLevel,
            isMale,
            wristCm,
            ankleCm,
            targetWeight,
            targetBodyFatPct,
        },
    }) {
        const user = new models.User({
            age,
            height,
            weight,
            experienceAge,
            currentBodyFatPct,
            activityLevel,
            isMale,
            wristCm,
            ankleCm,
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