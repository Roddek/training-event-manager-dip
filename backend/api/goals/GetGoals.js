function GetGoals({ models }) {
    return async function getGoals() {
        const { validateWeightLossGoal } = require('../../formulas/fatLossFormula');
        const { calculateBMI } = require('../../formulas/healthIndicators.js.js');
        const { validateMuscleGainGoal } = require('../../formulas/muscleGainFormula');
        const { validate1RMGoal } = require('../../formulas/strengthFormula');
        const { GOAL_TYPES } = require('../../common/goalTypes');

        const user = await models.User.findOne();
        const userProfile = {
            ageYears: user?.age,
            heightCm: user?.height,
            currentWeightKg: user?.weight,
            trainingYears: user?.experienceAge,
        };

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
                        const eta = validateWeightLossGoal(
                            Number(goal.currentValue),
                            Number(goal.targetValue),
                            targetDate,
                            {
                                heightCm: userProfile.heightCm,
                                ageYears: userProfile.ageYears,
                            },
                        );

                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.BMI) {
                        const heightCm = Number(params?.heightCm ?? userProfile.heightCm);
                        if (!Number.isFinite(heightCm) || heightCm <= 0) {
                            goal.eta = {
                                isRealistic: false,
                                message: 'Missing height for BMI calculation',
                            };
                        } else {
                            const bmi = calculateBMI(Number(goal.currentValue), heightCm);
                            goal.eta = {
                                isRealistic: true,
                                message: `BMI: ${bmi.score} (${bmi.category})`,
                                details: bmi,
                            };
                        }
                    } else if (type === GOAL_TYPES.MUSCLE_GAIN) {
                        const trainingYears = Number(params?.trainingYears ?? userProfile.trainingYears ?? 0);
                        const targetDate = new Date(goal.targetDate);
                        const eta = validateMuscleGainGoal(
                            trainingYears,
                            Number(goal.currentValue),
                            Number(goal.targetValue),
                            targetDate,
                            {},
                        );
                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.ONE_RM) {
                        const exerciseType = params?.exerciseType;
                        const bodyWeightKg = Number(userProfile.currentWeightKg ?? goal.currentValue);
                        const target1RMKg = Number(goal.targetValue);
                        const eta = validate1RMGoal(bodyWeightKg, target1RMKg, exerciseType);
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
            targetDate: goal.targetDate,
            currentValue: goal.currentValue,
            params: goal.params ?? {},
            eta: goal.eta ?? null,
            dateOfCalculation: goal.dateOfCalculation ?? null,
        }));
    };
}

module.exports = GetGoals;