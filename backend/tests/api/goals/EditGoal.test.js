const EditGoal = require('../../../api/goals/EditGoal');

describe('EditGoal', () => {
    test('updates supported fields and resets separate calculation fields', async () => {
        const findByIdAndUpdate = jest.fn().mockResolvedValue();
        const models = { Goal: { findByIdAndUpdate } };

        await expect(EditGoal({ models })({
            params: { goalId: 'goal-1' },
            data: {
                type: 'MUSCLE_GAIN',
                targetValue: 85,
                targetValue2: 5,
                targetDate: '2026-06-01',
                currentValue: 100,
            },
        })).resolves.toEqual({ status: 'success' });
        expect(findByIdAndUpdate).toHaveBeenCalledWith('goal-1', {
            type: 'MUSCLE_GAIN',
            name: 'Muscle gain',
            targetValue: 85,
            targetValue2: 5,
            targetDate: '2026-06-01',
            currentValue: 100,
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
            dateOfCalculation: null,
        });
    });

    test('supports partial edits without changing the goal type', async () => {
        const findByIdAndUpdate = jest.fn().mockResolvedValue();
        await EditGoal({ models: { Goal: { findByIdAndUpdate } } })({
            params: { goalId: 'goal-1' },
            data: { targetValue: 90, targetValue2: 1 },
        });
        expect(findByIdAndUpdate).toHaveBeenCalledWith('goal-1', {
            targetValue: 90,
            targetValue2: 1,
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
            dateOfCalculation: null,
        });
    });

    test.each([
        ['UNKNOWN', 'Unsupported goal type'],
        ['BMI', 'Unsupported goal type'],
        ['ONE_RM', 'Unsupported goal type'],
    ])('rejects invalid type data: %s', async (type, message) => {
        await expect(EditGoal({ models: { Goal: { findByIdAndUpdate: jest.fn() } } })({
            params: { goalId: 'goal-1' },
            data: { type },
        })).rejects.toMatchObject({ message, statusCode: 400 });
    });
});
