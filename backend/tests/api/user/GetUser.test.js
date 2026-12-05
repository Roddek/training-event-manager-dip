const GetUser = require('../../../api/user/GetUser');
const UserModel = require('../../../models/User');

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

test('GetUser serializes Mongoose Double fields as primitive numbers', async () => {
    const user = new UserModel({
        height: 180.5,
        weight: 72.4,
        currentBodyFatPct: 18.2,
        activityLevel: 1.55,
        dailyCalorieIntake: 2200.5,
        wrist: 17.3,
        ankle: 23.8,
    });
    const models = {
        User: {
            findOne: jest.fn().mockReturnValue({
                sort: jest.fn().mockResolvedValue(user),
            }),
        },
    };

    const profile = await GetUser({ models })();

    expect(profile).toMatchObject({
        height: 180.5,
        weight: 72.4,
        currentBodyFatPct: 18.2,
        activityLevel: 1.55,
        dailyCalorieIntake: 2200.5,
        wrist: 17.3,
        ankle: 23.8,
    });
    [
        'height',
        'weight',
        'currentBodyFatPct',
        'activityLevel',
        'dailyCalorieIntake',
        'wrist',
        'ankle',
    ].forEach((field) => {
        expect(typeof profile[field]).toBe('number');
    });
});
