function EditGoal({ models }) {
    return async function editGoal({ params: { goalId }, data }) {
        const { ValidationError } = require('../../common/errors');
        
        const {
            GOAL_TYPES,
            getGoalDisplayName,
            isSupportedGoalType,
        } = require('../../common/goalTypes');

        if (typeof data?.type !== 'undefined') {
            if (!isSupportedGoalType(data.type)) {
                throw new ValidationError('Unsupported goal type');
            }
        }

        const name =
            typeof data?.type !== 'undefined' ? getGoalDisplayName(data.type) : undefined;

        const update = {
            ...(typeof data?.type !== 'undefined'
                ? { type: data.type, name }
                : {}),
            ...(typeof data?.targetValue !== 'undefined' ? { targetValue: data.targetValue } : {}),
            ...(typeof data?.targetValue2 !== 'undefined' ? { targetValue2: data.targetValue2 } : {}),
            ...(typeof data?.targetDate !== 'undefined' ? { targetDate: data.targetDate } : {}),
            ...(typeof data?.currentValue !== 'undefined' ? { currentValue: data.currentValue } : {}),
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
            dateOfCalculation: null,
        };

        await models.Goal.findByIdAndUpdate(goalId, update);

        return {
            status: 'success',
        };
    };
}

module.exports = EditGoal;
