const GetUser = require('../../../api/user/GetUser');

test('GetUser returns the public profile fields', async () => {
    const user = {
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
        secret: 'private',
    };
    const models = {
        User: {
            findOne: jest.fn().mockReturnValue({
                sort: jest.fn().mockResolvedValue(user),
            }),
        },
    };
    await expect(GetUser({ models })()).resolves.toEqual({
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
    });
});

test('GetUser returns an empty object when no user exists', async () => {
    const models = {
        User: {
            findOne: jest.fn().mockReturnValue({
                sort: jest.fn().mockResolvedValue(null),
            }),
        },
    };
    await expect(GetUser({ models })()).resolves.toEqual({});
});
