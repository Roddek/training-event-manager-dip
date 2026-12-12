const DOUBLE_FIELDS = [
    'height',
    'weight',
    'currentBodyFatPct',
    'activityLevel',
    'dailyCalorieIntake',
    'wrist',
    'ankle',
];

function GetUser({ models }) {
    return async function getUser(req, res) {
        const user = await models.User.findOne().sort({ _id: 1 });

        if (!user) {
            return {}
        }

        const profile = {
            age: user.age,
            experienceLevel: user.experienceLevel,
            isMale: user.isMale,
        };

        for (const field of DOUBLE_FIELDS) {
            if (user[field] !== undefined && user[field] !== null) {
                const value = Number(user[field]);
                if (!Number.isFinite(value)) {
                    throw new Error(`User profile field "${field}" is not a finite number`);
                }
                profile[field] = value;
            }
        }

        return profile;
    };
}

module.exports = GetUser;