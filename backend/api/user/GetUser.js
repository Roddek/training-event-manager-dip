function GetUser({ models }) {
    return async function getUser(req, res) {
        let user = await models.User.findOne();

        if (!user) {
            return {}
        }

        return {
            age: user.age,
            height: user.height,
            weight: user.weight,
            experienceAge: user.experienceAge,
            currentBodyFatPct: user.currentBodyFatPct,
            activityLevel: user.activityLevel,
            isMale: user.isMale,
            wristCm: user.wristCm,
            ankleCm: user.ankleCm,
            targetWeight: user.targetWeight,
            targetBodyFatPct: user.targetBodyFatPct,
        };
    };
}

module.exports = GetUser;