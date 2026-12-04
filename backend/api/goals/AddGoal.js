function AddGoal({ models }) {
    return async function addGoal({
        data: { type, targetValue, targetValue2, targetDate, currentValue },
    }) {
        const { ValidationError } = require('../../common/errors');

        const {
            GOAL_TYPES,
            getGoalDisplayName,
            isSupportedGoalType,
        } = require('../../common/goalTypes');

        if (!isSupportedGoalType(type)) {
            throw new ValidationError('Unsupported goal type');
        }

        const name = getGoalDisplayName(type);

        const goal = new models.Goal({
            name,
            type,
            targetValue,
            targetValue2: targetValue2 ?? 0,
            targetDate,
            currentValue,
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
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