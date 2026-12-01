const GetEvents = require('../../../api/events/GetEvents');

describe('GetEvents', () => {
    test('returns unique events while preserving tag details', async () => {
        const events = [
            {
                name: 'Push workout',
                date: '2026-01-02',
                isDone: true,
                tag: { _id: 'tag-1', name: 'Training', color: '#2563eb' },
            },
            {
                name: 'Push workout',
                date: '2026-01-02',
                isDone: true,
                tag: { _id: 'tag-1', name: 'Training', color: '#2563eb' },
            },
            {
                name: 'Walk',
                date: '2026-01-03',
                isDone: false,
                tag: null,
            },
        ];
        const models = {
            Event: {
                find: jest.fn().mockReturnValue({
                    populate: jest.fn().mockResolvedValue(events),
                }),
            },
        };

        await expect(GetEvents({ models })()).resolves.toEqual([
            {
                name: 'Push workout',
                date: '2026-01-02',
                isDone: true,
                tag: { id: 'tag-1', name: 'Training', color: '#2563eb' },
            },
            {
                name: 'Walk',
                date: '2026-01-03',
                isDone: false,
            },
        ]);
    });
});
