function GetGoals({ models }) {
    return async function getGoals() {
        const goals = await models.Goal.find();

        return goals.map((goal) => ({
            id: goal._id.toString(),
            name: goal.name,
            targetValue: goal.targetValue,
            targetDate: goal.targetDate,
            currentValue: goal.currentValue,
        }));
    };
}

module.exports = GetGoals;