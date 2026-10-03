function AddGoal({ models }) {
    return async function addGoal({ data: { type, targetValue, targetDate, currentValue, params } }) {
        const { ValidationError } = require('../../common/errors');

        const {
            GOAL_TYPES,
            getGoalDisplayName,
            isSupportedGoalType,
            isSupportedOneRmExercise,
        } = require('../../common/goalTypes');

        if (!isSupportedGoalType(type)) {
            throw new ValidationError('Unsupported goal type');
        }

        if (type === GOAL_TYPES.ONE_RM && !isSupportedOneRmExercise(params?.exerciseType)) {
            throw new ValidationError('Unsupported 1RM exercise type');
        }

        const name = getGoalDisplayName(type, params);

        const goal = new models.Goal({
            name,
            type,
            targetValue,
            targetValue2: params?.targetValue2 ?? 0,
            targetDate,
            currentValue,
            params: params ?? {},
            eta: null,
            dateOfCalculation: null,
        });
        await goal.save();

        return {
            status: 'success',
            id: goal._id.toString(),
        };
    }
}

module.exports = AddGoal;