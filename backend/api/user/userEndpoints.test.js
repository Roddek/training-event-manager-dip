const CreateUser = require('./CreateUser');
const EditUser = require('./EditUser');
const GetUser = require('./GetUser');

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

describe('user endpoints', () => {
    test('creates a user from the complete profile payload', async () => {
        const save = jest.fn().mockResolvedValue();
        const models = {
            User: jest.fn().mockImplementation((values) => ({ ...values, save })),
        };

        await expect(CreateUser({ models })({ data: profile }))
            .resolves.toEqual({ status: 'success' });
        expect(models.User).toHaveBeenCalledWith(profile);
        expect(save).toHaveBeenCalled();
    });

    test('returns an empty object when no user exists', async () => {
        const models = {
            User: {
                findOne: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue(null),
                }),
            },
        };

        await expect(GetUser({ models })()).resolves.toEqual({});
    });

    test('updates only supplied fields', async () => {
        const user = { ...profile, save: jest.fn().mockResolvedValue() };
        const models = {
            User: {
                findOne: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue(user),
                }),
            },
        };

        await expect(EditUser({ models })({ data: { weight: 78 } }))
            .resolves.toEqual({ status: 'success' });
        expect(user.weight).toBe(78);
        expect(user.height).toBe(180);
        expect(user.save).toHaveBeenCalled();
    });
});
