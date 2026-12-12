const DeleteGoal = require('../../../api/goals/DeleteGoal');

test('DeleteGoal deletes the requested goal', async () => {
    const findByIdAndDelete = jest.fn().mockResolvedValue();
    await expect(DeleteGoal({ models: { Goal: { findByIdAndDelete } } })({
        params: { goalId: 'goal-1' },
    })).resolves.toEqual({ status: 'success' });
    expect(findByIdAndDelete).toHaveBeenCalledWith('goal-1');
});
