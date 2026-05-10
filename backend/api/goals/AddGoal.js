function AddGoal({ models }) {
    return async function addGoal({ data: { name, targetValue, targetDate, currentValue } }) {
        const goal = new models.Goal({
            name,
            targetValue,
            targetDate,
            currentValue,
        });
        await goal.save();

        return {
            status: 'success',
        };
    }
}

module.exports = AddGoal;