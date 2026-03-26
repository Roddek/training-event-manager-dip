function CreateUser({ models }) {
    return async function createUser({ data: { age, height, weight, experienceAge } }) {
        const user = new models.User({
            age,
            height,
            weight,
            experienceAge,
        });

        await user.save();

        return {
            status: 'success',
        };
    };
}

module.exports = CreateUser;