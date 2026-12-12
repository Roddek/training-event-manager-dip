jest.mock('../../../formulas/fatLossFormula', () => ({
    calculateMonthsToLoseWeight: jest.fn().mockReturnValue({ isRealistic: true, message: 'weight' }),
}));
jest.mock('../../../formulas/muscleGainFormula', () => ({
    calculateMonthsToGainMuscle: jest.fn().mockReturnValue({ isRealistic: true, message: 'muscle' }),
}));

const GetGoals = require('../../../api/goals/GetGoals');
const GoalModel = require('../../../models/Goal');

function goal(type, overrides = {}) {
    return {
        _id: { toString: () => `${type}-1` },
        type,
        targetValue: 80,
        targetValue2: 2,
        targetDate: '2026-06-01',
        currentValue: 80,
        message: null,
        isRealistic: null,
        etaAdditionalInfo: null,
        etaExplanation: null,
        dateOfCalculation: null,
        save: jest.fn().mockResolvedValue(),
        ...overrides,
    };
}

function modelsFor(goals, user = { height: 180, currentWeight: 80 }) {
    return {
        User: { findOne: jest.fn().mockResolvedValue(user) },
        Goal: { find: jest.fn().mockResolvedValue(goals) },
    };
}

describe('GetGoals', () => {
    test('returns an empty list without a user', async () => {
        const models = {
            User: { findOne: jest.fn().mockResolvedValue(null) },
            Goal: { find: jest.fn() },
        };
        await expect(GetGoals({ models })()).resolves.toEqual([]);
    });

    test('returns cached goals without recalculating them', async () => {
        const today = new Date().toISOString().slice(0, 10);
        const cached = goal('WEIGHT_LOSS', {
            message: 'cached',
            isRealistic: true,
            dateOfCalculation: today,
        });
        const models = modelsFor([cached]);
        const result = await GetGoals({ models })();
        expect(result[0].message).toBe('cached');
        expect(cached.save).not.toHaveBeenCalled();
    });

    test('uses the calculation date as the cache marker, even when the message is empty', async () => {
        const today = new Date().toISOString().slice(0, 10);
        const cached = goal('WEIGHT_LOSS', {
            message: null,
            dateOfCalculation: today,
        });

        const result = await GetGoals({ models: modelsFor([cached]) })();

        expect(result[0].message).toBeNull();
        expect(cached.save).not.toHaveBeenCalled();
    });

    test('returns Mongoose Double values as numbers for OpenAPI validation', async () => {
        const today = new Date().toISOString().slice(0, 10);
        const mongooseGoal = new GoalModel({
            type: 'MUSCLE_GAIN',
            targetValue: 80.5,
            targetValue2: 15.2,
            currentValue: 72.3,
            targetDate: '2026-12-01',
            message: 'cached',
            dateOfCalculation: today,
        });
        const [result] = await GetGoals({ models: modelsFor([mongooseGoal]) })();

        expect(result).toMatchObject({
            targetValue: 80.5,
            targetValue2: 15.2,
            currentValue: 72.3,
        });
        expect(typeof result.targetValue).toBe('number');
        expect(typeof result.targetValue2).toBe('number');
        expect(typeof result.currentValue).toBe('number');
    });

    test('calculates each enabled goal type into separate fields', async () => {
        const goals = [
            goal('WEIGHT_LOSS'),
            goal('MUSCLE_GAIN'),
        ];
        const result = await GetGoals({ models: modelsFor(goals) })();
        expect(result[0]).not.toHaveProperty('name');
        expect(result.map((item) => item.message)).toEqual([
            'weight',
            'muscle',
        ]);
        expect(result[0]).toMatchObject({
            isRealistic: true,
            etaAdditionalInfo: null,
            etaExplanation: null,
        });
        goals.forEach((item) => expect(item.save).toHaveBeenCalled());
    });

    test('returns an unsupported result for disabled goal types', async () => {
        const goals = [
            goal('BMI'),
            goal('ONE_RM'),
            goal('UNKNOWN'),
        ];
        const result = await GetGoals({ models: modelsFor(goals) })();
        expect(result.map((item) => item.message)).toEqual([
            'Unsupported goal type',
            'Unsupported goal type',
            'Unsupported goal type',
        ]);
    });

    test('returns a failure eta when a calculation throws', async () => {
        const { calculateMonthsToLoseWeight } = require('../../../formulas/fatLossFormula');
        calculateMonthsToLoseWeight.mockImplementationOnce(() => {
            throw new Error('calculation failed');
        });
        const [result] = await GetGoals({ models: modelsFor([goal('WEIGHT_LOSS')]) })();
        expect(result).toMatchObject({
            message: 'Failed to calculate goal',
            isRealistic: false,
            etaAdditionalInfo: null,
            etaExplanation: null,
        });
    });
});
