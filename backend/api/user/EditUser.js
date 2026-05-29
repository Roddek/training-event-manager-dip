function EditUser({ models }) {
    return async function editUser({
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
        const user = await models.User.findOne();

        if (!user) {
            return {};
        }

        if (age !== undefined) user.age = age;
        if (height !== undefined) user.height = height;
        if (weight !== undefined) user.weight = weight;
        if (experienceAge !== undefined) user.experienceAge = experienceAge;
        if (currentBodyFatPct !== undefined) user.currentBodyFatPct = currentBodyFatPct;
        if (activityLevel !== undefined) user.activityLevel = activityLevel;
        if (isMale !== undefined) user.isMale = isMale;
        if (wristCm !== undefined) user.wristCm = wristCm;
        if (ankleCm !== undefined) user.ankleCm = ankleCm;
        if (targetWeight !== undefined) user.targetWeight = targetWeight;
        if (targetBodyFatPct !== undefined) user.targetBodyFatPct = targetBodyFatPct;
        await user.save();

        return {
            status: 'success',
        };
    };
}

module.exports = EditUser;
