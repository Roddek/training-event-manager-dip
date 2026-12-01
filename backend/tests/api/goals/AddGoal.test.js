const AddGoal = require('../../../api/goals/AddGoal');

describe('AddGoal', () => {
    function createModels() {
        const savedGoal = { _id: { toString: () => 'goal-1' } };
        return {
            Goal: jest.fn().mockImplementation((values) => {
                const goal = {
                    ...values,
                    _id: savedGoal._id,
                    save: jest.fn().mockResolvedValue(savedGoal),
                };
                return goal;
            }),
        };
    }

    test('creates a supported one-rep-max goal with its display name', async () => {
        const models = createModels();
        const result = await AddGoal({ models })({
            data: {
                type: 'ONE_RM',
                targetValue: 120,
                targetDate: '2026-06-01',
                currentValue: 100,
                params: { exerciseType: 'BENCH_PRESS', targetValue2: 5 },
            },
        });

        expect(models.Goal).toHaveBeenCalledWith(expect.objectContaining({
            name: '1RM - Bench press',
            type: 'ONE_RM',
            targetValue2: 5,
            params: { exerciseType: 'BENCH_PRESS', targetValue2: 5 },
            eta: null,
            dateOfCalculation: null,
        }));
        expect(result).toEqual({ status: 'success', id: 'goal-1' });
    });

    test('rejects unsupported goal and exercise types', async () => {
        const models = createModels();
        const addGoal = AddGoal({ models });

        await expect(addGoal({ data: { type: 'UNKNOWN', params: {} } }))
            .rejects.toMatchObject({ message: 'Unsupported goal type', statusCode: 400 });
        await expect(addGoal({
            data: { type: 'ONE_RM', params: { exerciseType: 'CURL' } },
        })).rejects.toMatchObject({
            message: 'Unsupported 1RM exercise type',
            statusCode: 400,
        });

        expect(models.Goal).not.toHaveBeenCalled();
    });
});
