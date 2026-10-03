const { calculateMonthsToLoseWeight } = require('../../formulas/fatLossFormula');
const { calculateBMI } = require('../../formulas/healthIndicators.js.js');
const { calculateMonthsToGainMuscle } = require('../../formulas/muscleGainFormula');
const { validate1RMGoal } = require('../../formulas/strengthFormula');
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
                const needsRecalc = !goal.eta || goal.dateOfCalculation !== today;
                if (!needsRecalc) {
                    return goal;
                }

                const type = goal.type ?? GOAL_TYPES.WEIGHT_LOSS;
                const params = goal.params ?? {};

                try {
                    if (type === GOAL_TYPES.WEIGHT_LOSS) {
                        const targetDate = new Date(goal.targetDate);
                        const eta = calculateMonthsToLoseWeight(
                            Number(goal.targetValue),
                            targetDate,
                            user
                        );

                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.BMI) {
                        const height = Number(params?.height ?? user.height);
                        if (!Number.isFinite(height) || height <= 0) {
                            goal.eta = {
                                isRealistic: false,
                                message: 'Missing height for BMI calculation',
                            };
                        } else {
                            const bmi = calculateBMI(Number(goal.currentValue), height);
                            goal.eta = {
                                isRealistic: true,
                                message: `BMI: ${bmi.score} (${bmi.category})`,
                                details: bmi,
                            };
                        }
                    } else if (type === GOAL_TYPES.MUSCLE_GAIN) {
                        const targetDate = new Date(goal.targetDate);

                        const eta = calculateMonthsToGainMuscle(
                            targetDate,
                            Number(goal.targetValue),
                            user,
                            Number(goal.targetValue2)
                        );
                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.ONE_RM) {
                        const exerciseType = params?.exerciseType;
                        const bodyWeight = Number(user.currentWeight ?? goal.currentValue);
                        const target1RMKg = Number(goal.targetValue);
                        const eta = validate1RMGoal(bodyWeight, target1RMKg, exerciseType);
                        goal.eta = eta;
                    } else {
                        goal.eta = {
                            isRealistic: false,
                            message: 'Unsupported goal type',
                        };
                    }
                } catch (e) {
                    goal.eta = {
                        isRealistic: false,
                        message: 'Failed to calculate goal',
                    };
                }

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
            params: goal.params ?? {},
            eta: goal.eta ?? null,
            dateOfCalculation: goal.dateOfCalculation ?? null,
        }));
    };
}

module.exports = GetGoals;