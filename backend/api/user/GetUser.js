function GetUser({ models }) {
    return async function getUser(req, res) {
        const user = await models.User.findOne().sort({ _id: 1 });

        if (!user) {
            return {}
        }

        return {
            age: user.age,
            height: user.height,
            weight: user.weight,
            experienceLevel: user.experienceLevel,
            currentBodyFatPct: user.currentBodyFatPct,
            activityLevel: user.activityLevel,
            dailyCalorieIntake: user.dailyCalorieIntake,
            isMale: user.isMale,
            wrist: user.wrist,
            ankle: user.ankle,
            targetWeight: user.targetWeight,
            targetBodyFatPct: user.targetBodyFatPct,
        };
    };
}

module.exports = GetUser;