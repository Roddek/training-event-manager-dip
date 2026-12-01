const EditUser = require('../../../api/user/EditUser');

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

function modelsFor(user) {
    return {
        User: {
            findOne: jest.fn().mockReturnValue({
                sort: jest.fn().mockResolvedValue(user),
            }),
        },
    };
}

test('EditUser updates every supplied profile field', async () => {
    const user = { ...profile, save: jest.fn().mockResolvedValue() };
    await EditUser({ models: modelsFor(user) })({ data: profile });
    expect(user).toMatchObject(profile);
    expect(user.save).toHaveBeenCalled();
});

test('EditUser leaves the profile unchanged when no user exists', async () => {
    await expect(EditUser({ models: modelsFor(null) })({ data: { weight: 70 } }))
        .resolves.toEqual({});
});
