const EditGoal = require('../../../api/goals/EditGoal');

describe('EditGoal', () => {
    test('updates supported fields and resets calculation metadata', async () => {
        const findByIdAndUpdate = jest.fn().mockResolvedValue();
        const models = { Goal: { findByIdAndUpdate } };

        await expect(EditGoal({ models })({
            params: { goalId: 'goal-1' },
            data: {
                type: 'ONE_RM',
                targetValue: 120,
                targetValue2: 5,
                targetDate: '2026-06-01',
                currentValue: 100,
                params: { exerciseType: 'SQUAT' },
            },
        })).resolves.toEqual({ status: 'success' });
        expect(findByIdAndUpdate).toHaveBeenCalledWith('goal-1', {
            type: 'ONE_RM',
            name: '1RM - Squat',
            targetValue: 120,
            targetValue2: 5,
            targetDate: '2026-06-01',
            currentValue: 100,
            params: { exerciseType: 'SQUAT' },
            eta: null,
            dateOfCalculation: null,
        });
    });

    test('supports partial edits without changing the goal type', async () => {
        const findByIdAndUpdate = jest.fn().mockResolvedValue();
        await EditGoal({ models: { Goal: { findByIdAndUpdate } } })({
            params: { goalId: 'goal-1' },
            data: { targetValue: 90, targetValue2: 1, params: null },
        });
        expect(findByIdAndUpdate).toHaveBeenCalledWith('goal-1', {
            targetValue: 90,
            targetValue2: 1,
            params: {},
            eta: null,
            dateOfCalculation: null,
        });
    });

    test.each([
        ['UNKNOWN', {}, 'Unsupported goal type'],
        ['ONE_RM', {}, 'Unsupported 1RM exercise type'],
    ])('rejects invalid type data: %s', async (type, params, message) => {
        await expect(EditGoal({ models: { Goal: { findByIdAndUpdate: jest.fn() } } })({
            params: { goalId: 'goal-1' },
            data: { type, params },
        })).rejects.toMatchObject({ message, statusCode: 400 });
    });

    test('rejects an invalid exercise type even without changing goal type', async () => {
        await expect(EditGoal({ models: { Goal: { findByIdAndUpdate: jest.fn() } } })({
            params: { goalId: 'goal-1' },
            data: { params: { exerciseType: 'CURL' } },
        })).rejects.toMatchObject({
            message: 'Unsupported 1RM exercise type',
            statusCode: 400,
        });
    });
});
