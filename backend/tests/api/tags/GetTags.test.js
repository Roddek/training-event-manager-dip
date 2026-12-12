const GetTags = require('../../../api/tags/GetTags');

test('GetTags returns only the public tag fields', async () => {
    const models = {
        Tag: {
            find: jest.fn().mockResolvedValue([
                { name: 'Training', color: '#2563eb', secret: true },
            ]),
        },
    };
    await expect(GetTags({ models })()).resolves.toEqual([
        { name: 'Training', color: '#2563eb' },
    ]);
});
