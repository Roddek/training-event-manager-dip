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

    test('creates a muscle-gain goal with its second target and separate calculation fields', async () => {
        const models = createModels();
        const result = await AddGoal({ models })({
            data: {
                type: 'MUSCLE_GAIN',
                targetValue: 70,
                targetValue2: 12,
                targetDate: '2026-06-01',
                currentValue: 100,
            },
        });

        expect(models.Goal).toHaveBeenCalledWith(expect.objectContaining({
            type: 'MUSCLE_GAIN',
            targetValue2: 12,
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
            dateOfCalculation: null,
        }));
        expect(models.Goal.mock.calls[0][0]).not.toHaveProperty('name');
        expect(result).toEqual({ status: 'success', id: 'goal-1' });
    });

    test('rejects unsupported goal and exercise types', async () => {
        const models = createModels();
        const addGoal = AddGoal({ models });

        await expect(addGoal({ data: { type: 'UNKNOWN' } }))
            .rejects.toMatchObject({ message: 'Unsupported goal type', statusCode: 400 });
        await expect(addGoal({ data: { type: 'BMI' } }))
            .rejects.toMatchObject({ message: 'Unsupported goal type', statusCode: 400 });
        await expect(addGoal({ data: { type: 'ONE_RM' } }))
            .rejects.toMatchObject({ message: 'Unsupported goal type', statusCode: 400 });

        expect(models.Goal).not.toHaveBeenCalled();
    });
});
