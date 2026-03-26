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
        }
    };
}

module.exports = GetUser;