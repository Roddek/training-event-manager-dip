jest.mock('../../../formulas/fatLossFormula', () => ({
    calculateMonthsToLoseWeight: jest.fn().mockReturnValue({ isRealistic: true, message: 'weight' }),
}));
jest.mock('../../../formulas/healthIndicators.js.js', () => ({
    calculateBMI: jest.fn().mockReturnValue({ score: 24.7, category: 'Normal' }),
}));
jest.mock('../../../formulas/muscleGainFormula', () => ({
    calculateMonthsToGainMuscle: jest.fn().mockReturnValue({ isRealistic: true, message: 'muscle' }),
}));
jest.mock('../../../formulas/strengthFormula', () => ({
    validate1RMGoal: jest.fn().mockReturnValue({ isRealistic: true, message: 'strength' }),
}));

const GetGoals = require('../../../api/goals/GetGoals');

function goal(type, overrides = {}) {
    return {
        _id: { toString: () => `${type}-1` },
        type,
        name: type,
        targetValue: 80,
        targetValue2: 2,
        targetDate: '2026-06-01',
        currentValue: 80,
        params: { height: 180, exerciseType: 'SQUAT' },
        eta: null,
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
        const cached = goal('BMI', {
            eta: { isRealistic: true, message: 'cached' },
            dateOfCalculation: today,
        });
        const models = modelsFor([cached]);
        const result = await GetGoals({ models })();
        expect(result[0].eta.message).toBe('cached');
        expect(cached.save).not.toHaveBeenCalled();
    });

    test('calculates each supported goal type', async () => {
        const goals = [
            goal('WEIGHT_LOSS'),
            goal('BMI'),
            goal('MUSCLE_GAIN'),
            goal('ONE_RM'),
        ];
        const result = await GetGoals({ models: modelsFor(goals) })();
        expect(result.map((item) => item.eta.message)).toEqual([
            'weight',
            'BMI: 24.7 (Normal)',
            'muscle',
            'strength',
        ]);
        goals.forEach((item) => expect(item.save).toHaveBeenCalled());
    });

    test('handles missing BMI height and unsupported goal types', async () => {
        const goals = [
            goal('BMI', { params: { height: 0 } }),
            goal('UNKNOWN'),
        ];
        const result = await GetGoals({
            models: modelsFor(goals, { height: 0 }),
        })();
        expect(result[0].eta.message).toBe('Missing height for BMI calculation');
        expect(result[1].eta.message).toBe('Unsupported goal type');
    });

    test('returns a failure eta when a calculation throws', async () => {
        const { calculateMonthsToLoseWeight } = require('../../../formulas/fatLossFormula');
        calculateMonthsToLoseWeight.mockImplementationOnce(() => {
            throw new Error('calculation failed');
        });
        const [result] = await GetGoals({ models: modelsFor([goal('WEIGHT_LOSS')]) })();
        expect(result.eta).toEqual({
            isRealistic: false,
            message: 'Failed to calculate goal',
        });
    });
});
