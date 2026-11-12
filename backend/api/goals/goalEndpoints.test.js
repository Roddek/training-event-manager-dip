const DeleteGoal = require('./DeleteGoal');
const EditGoal = require('./EditGoal');
const GetGoals = require('./GetGoals');

describe('goal endpoints', () => {
    test('edits a goal and recalculates its display name', async () => {
        const models = {
            Goal: { findByIdAndUpdate: jest.fn().mockResolvedValue() },
        };

        await expect(EditGoal({ models })({
            params: { goalId: 'goal-1' },
            data: {
                type: 'ONE_RM',
                targetValue: 120,
                params: { exerciseType: 'SQUAT' },
            },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Goal.findByIdAndUpdate).toHaveBeenCalledWith('goal-1', {
            type: 'ONE_RM',
            name: '1RM - Squat',
            targetValue: 120,
            params: { exerciseType: 'SQUAT' },
            eta: null,
            dateOfCalculation: null,
        });
    });

    test('rejects invalid goal updates and deletes valid goals', async () => {
        const models = {
            Goal: {
                findByIdAndUpdate: jest.fn(),
                findByIdAndDelete: jest.fn().mockResolvedValue(),
            },
        };

        await expect(EditGoal({ models })({
            params: { goalId: 'goal-1' },
            data: { type: 'UNKNOWN' },
        })).rejects.toMatchObject({ message: 'Unsupported goal type', statusCode: 400 });
        await expect(DeleteGoal({ models })({ params: { goalId: 'goal-1' } }))
            .resolves.toEqual({ status: 'success' });
        expect(models.Goal.findByIdAndDelete).toHaveBeenCalledWith('goal-1');
    });

    test('returns no goals when a profile has not been created', async () => {
        const models = {
            User: { findOne: jest.fn().mockResolvedValue(null) },
            Goal: { find: jest.fn() },
        };

        await expect(GetGoals({ models })()).resolves.toEqual([]);
        expect(models.Goal.find).not.toHaveBeenCalled();
    });

    test('enriches BMI goals and persists the calculation date', async () => {
        const goal = {
            _id: { toString: () => 'goal-1' },
            type: 'BMI',
            name: 'BMI',
            targetValue: 75,
            targetValue2: 0,
            targetDate: '2026-06-01',
            currentValue: 80,
            params: { height: 180 },
            eta: null,
            dateOfCalculation: null,
            save: jest.fn().mockResolvedValue(),
        };
        const models = {
            User: { findOne: jest.fn().mockResolvedValue({ height: 175 }) },
            Goal: { find: jest.fn().mockResolvedValue([goal]) },
        };

        const result = await GetGoals({ models })();

        expect(result[0]).toEqual(expect.objectContaining({
            id: 'goal-1',
            type: 'BMI',
            eta: expect.objectContaining({
                isRealistic: true,
                message: expect.stringContaining('BMI:'),
            }),
        }));
        expect(goal.save).toHaveBeenCalled();
        expect(goal.dateOfCalculation).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
});
