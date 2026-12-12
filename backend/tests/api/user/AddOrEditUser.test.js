const AddOrEditUser = require('../../../api/user/AddOrEditUser');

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
};

function modelsFor(user) {
    const newUser = { save: jest.fn().mockResolvedValue() };
    const User = jest.fn().mockImplementation(() => newUser);
    User.findOne = jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue(user),
    });

    return {
        User,
        newUser,
        Goal: {
            updateMany: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
        },
    };
}

test('AddOrEditUser updates every supplied profile field', async () => {
    const user = { ...profile, save: jest.fn().mockResolvedValue() };
    await AddOrEditUser({ models: modelsFor(user) })({ data: profile });
    expect(user).toMatchObject(profile);
    expect(user.save).toHaveBeenCalled();
});

test('AddOrEditUser invalidates goal calculations when a formula input changes', async () => {
    const user = { ...profile, weight: 75, save: jest.fn().mockResolvedValue() };
    const models = modelsFor(user);

    await AddOrEditUser({ models })({ data: { weight: 80 } });

    expect(models.Goal.updateMany).toHaveBeenCalledWith(
        {},
        { $set: { dateOfCalculation: null } },
    );
});

test('AddOrEditUser creates a profile from the supplied fields when no user exists', async () => {
    const models = modelsFor(null);

    await expect(AddOrEditUser({ models })({ data: { weight: 70 } })).resolves.toEqual({
        status: 'success',
    });

    expect(models.User).toHaveBeenCalledWith({});
    expect(models.newUser.weight).toBe(70);
    expect(models.newUser.save).toHaveBeenCalled();
    expect(models.Goal.updateMany).toHaveBeenCalledWith(
        {},
        { $set: { dateOfCalculation: null } },
    );
});
