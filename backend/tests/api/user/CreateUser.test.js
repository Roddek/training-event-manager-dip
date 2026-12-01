const CreateUser = require('../../../api/user/CreateUser');

test('CreateUser persists the complete profile payload', async () => {
    const profile = {
        age: 30,
        height: 180,
        weight: 80,
        experienceLevel: 2,
        currentBodyFatPct: 15,
        activityLevel: 2,
        dailyCalorieIntake: 2500,
        isMale: true,
        wrist: 17,
        ankle: 24,
        targetWeight: 75,
        targetBodyFatPct: 12,
    };
    const save = jest.fn().mockResolvedValue();
    const User = jest.fn().mockImplementation((values) => ({ ...values, save }));

    await expect(CreateUser({ models: { User } })({ data: profile }))
        .resolves.toEqual({ status: 'success' });
    expect(User).toHaveBeenCalledWith(profile);
    expect(save).toHaveBeenCalled();
});
