function DeleteGoal({ models }) {
    return async function deleteGoal({ params: { goalId } }) {
        await models.Goal.findByIdAndDelete(goalId);

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteGoal;