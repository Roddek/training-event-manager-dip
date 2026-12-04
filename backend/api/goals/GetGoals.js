const { calculateMonthsToLoseWeight } = require('../../formulas/fatLossFormula');
const { calculateMonthsToGainMuscle } = require('../../formulas/muscleGainFormula');
const { GOAL_TYPES } = require('../../common/goalTypes');

function GetGoals({ models }) {
    return async function getGoals() {
        const user = await models.User.findOne();

        if (!user) {
            return [];
        }
        
        const goals = await models.Goal.find();
        const today = new Date().toISOString().slice(0, 10);

        const enrichedGoals = await Promise.all(
            goals.map(async (goal) => {
                const needsRecalc = !goal.message || goal.dateOfCalculation !== today;
                if (!needsRecalc) {
                    return goal;
                }

                const type = goal.type ?? GOAL_TYPES.WEIGHT_LOSS;
                let result;

                try {
                    if (type === GOAL_TYPES.WEIGHT_LOSS) {
                        const targetDate = new Date(goal.targetDate);
                        result = calculateMonthsToLoseWeight(
                            Number(goal.targetValue),
                            targetDate,
                            user
                        );
                    } else if (type === GOAL_TYPES.MUSCLE_GAIN) {
                        const targetDate = new Date(goal.targetDate);

                        result = calculateMonthsToGainMuscle(
                            targetDate,
                            Number(goal.targetValue),
                            user,
                            Number(goal.targetValue2)
                        );
                    // Disabled until BMI and 1RM goals are supported by the app.
                    /*
                    } else if (type === 'BMI') {
                        const height = Number(user.height);
                        result = calculateBMI(Number(goal.currentValue), height);
                    } else if (type === 'ONE_RM') {
                        result = validate1RMGoal(
                            Number(user.currentWeight ?? goal.currentValue),
                            Number(goal.targetValue),
                            goal.exerciseType
                        );
                    */
                    } else {
                        result = {
                            isRealistic: false,
                            message: 'Unsupported goal type',
                        };
                    }
                } catch (e) {
                    result = {
                        isRealistic: false,
                        message: 'Failed to calculate goal',
                    };
                }

                goal.message = result.message ?? null;
                goal.isRealistic = result.isRealistic ?? null;
                goal.etaAdditionalInfo = result.additionalInfo ?? null;
                goal.etaExplanation = result.explanation ?? null;
                goal.dateOfCalculation = today;
                await goal.save();
                return goal;
            }),
        );

        return enrichedGoals.map((goal) => ({
            id: goal._id.toString(),
            type: goal.type ?? GOAL_TYPES.WEIGHT_LOSS,
            name: goal.name,
            targetValue: goal.targetValue,
            targetValue2: goal.targetValue2,
            targetDate: goal.targetDate,
            currentValue: goal.currentValue,
            message: goal.message ?? null,
            isRealistic: goal.isRealistic ?? null,
            etaAdditionalInfo: goal.etaAdditionalInfo ?? null,
            etaExplanation: goal.etaExplanation ?? null,
            dateOfCalculation: goal.dateOfCalculation ?? null,
        }));
    };
}

module.exports = GetGoals;