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

        const userProfile = {
            ageYears: user.age,
            height: user.height,
            currentWeight: user.weight,
            trainingYears: user.experienceAge,
            currentBodyFatPct: user.currentBodyFatPct,
            activityLevel: user.activityLevel,
            isMale: user.isMale ?? true,
            wrist: user.wrist,
            ankle: user.ankle,
            targetWeight: user.targetWeight,
            targetBodyFatPct: user.targetBodyFatPct,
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
                        const eta = calculateMonthsToLoseWeight(
                            Number(goal.currentValue),
                            Number(goal.targetValue),
                            targetDate,
                            {
                                heightCm: userProfile.height,
                                weightKg: userProfile.currentWeight,
                                ageYears: userProfile.ageYears,
                                isMale: userProfile.isMale,
                                activityLevel: userProfile.activityLevel,
                                currentBodyFatPct: userProfile.currentBodyFatPct,
                            },
                        );

                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.BMI) {
                        const heightCm = Number(params?.height ?? userProfile.height);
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
                        const targetDate = new Date(goal.targetDate);
                        const goalCurrentWeightKg = Number(goal.currentValue);
                        const goalTargetWeightKg = Number(goal.targetValue);

                        const targetWeight = Number(
                            params?.targetWeight ?? userProfile.targetWeight,
                        );
                        const targetBodyFatPct = Number(
                            params?.targetBodyFatPct ?? userProfile.targetBodyFatPct,
                        );

                        const eta = calculateMonthsToGainMuscle(
                            targetDate,
                            Number.isFinite(goalTargetWeightKg)
                                ? goalTargetWeightKg
                                : targetWeight,
                            {
                                heightCm: userProfile.height,
                                weightKg: Number.isFinite(goalCurrentWeightKg)
                                    ? goalCurrentWeightKg
                                    : userProfile.currentWeight,
                                bodyFatPct: userProfile.currentBodyFatPct,
                                wristCm: userProfile.wrist,
                                ankleCm: userProfile.ankle,
                                experienceAge: userProfile.trainingYears,
                            },
                            Number.isFinite(targetBodyFatPct)
                                ? targetBodyFatPct
                                : undefined,
                        );
                        goal.eta = eta;
                    } else if (type === GOAL_TYPES.ONE_RM) {
                        const exerciseType = params?.exerciseType;
                        const bodyWeight = Number(userProfile.currentWeight ?? goal.currentValue);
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
            targetDate: goal.targetDate,
            currentValue: goal.currentValue,
            params: goal.params ?? {},
            eta: goal.eta ?? null,
            dateOfCalculation: goal.dateOfCalculation ?? null,
        }));
    };
}

module.exports = GetGoals;