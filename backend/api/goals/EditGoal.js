function EditGoal({ models }) {
    return async function editGoal({ params: { goalId }, data }) {
        const { ValidationError } = require('../../common/errors');
        
        const {
            GOAL_TYPES,
            getGoalDisplayName,
            isSupportedGoalType,
            isSupportedOneRmExercise,
        } = require('../../common/goalTypes');

        if (typeof data?.type !== 'undefined') {
            if (!isSupportedGoalType(data.type)) {
                throw new ValidationError('Unsupported goal type');
            }
        }

        if (typeof data?.type !== 'undefined' && data.type === GOAL_TYPES.ONE_RM) {
            if (!isSupportedOneRmExercise(data?.params?.exerciseType)) {
                throw new ValidationError('Unsupported 1RM exercise type');
            }
        }

        if (typeof data?.params?.exerciseType !== 'undefined') {
            if (!isSupportedOneRmExercise(data.params.exerciseType)) {
                throw new ValidationError('Unsupported 1RM exercise type');
            }
        }

        const name =
            typeof data?.type !== 'undefined' ? getGoalDisplayName(data.type, data?.params) : undefined;

        const update = {
            ...(typeof data?.type !== 'undefined'
                ? { type: data.type, name }
                : {}),
            ...(typeof data?.targetValue !== 'undefined' ? { targetValue: data.targetValue } : {}),
            ...(typeof data?.targetValue2 !== 'undefined' ? { targetValue2: data.targetValue2 } : {}),
            ...(typeof data?.targetDate !== 'undefined' ? { targetDate: data.targetDate } : {}),
            ...(typeof data?.currentValue !== 'undefined' ? { currentValue: data.currentValue } : {}),
            ...(typeof data?.params !== 'undefined' ? { params: data.params ?? {} } : {}),
            eta: null,
            dateOfCalculation: null,
        };

        await models.Goal.findByIdAndUpdate(goalId, update);

        return {
            status: 'success',
        };
    };
}

module.exports = EditGoal;
