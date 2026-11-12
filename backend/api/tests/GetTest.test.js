const GetTest = require('./GetTest');

describe('GetTest', () => {
    test('returns an existing sample', async () => {
        const models = {
            Sample: {
                findOne: jest.fn().mockResolvedValue({ title: 'Existing sample' }),
            },
        };

        await expect(GetTest({ models })({})).resolves.toEqual({
            title: 'Existing sample',
        });
        expect(models.Sample.create).toBeUndefined();
    });

    test('creates and returns the sample when none exists', async () => {
        const models = {
            Sample: {
                findOne: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockResolvedValue({ title: 'Created sample' }),
            },
        };

        await expect(GetTest({ models })({})).resolves.toEqual({
            title: 'Created sample',
        });
        expect(models.Sample.create).toHaveBeenCalledWith({
            title: 'This is a sample title',
        });
    });
});
