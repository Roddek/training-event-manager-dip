function EditUser({ models }) {
    return async function editUser({ data: { age, height, weight, experienceAge } }) {
        const user = await models.User.findOne();

        if (!user) {
            return {};
        }

        user.age = age;
        user.height = height;
        user.weight = weight;
        user.experienceAge = experienceAge;
        await user.save();

        return {
            status: 'success',
        };
    };
}

module.exports = EditUser;
