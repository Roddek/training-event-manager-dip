const Event = require('../../models/Event');
const Goal = require('../../models/Goal');
const RemoteDashboardChart = require('../../models/RemoteDashboardChart');
const Tag = require('../../models/Tag');
const Track = require('../../models/Track');
const TrackDataSeries = require('../../models/TrackDataSeries');
const TrackedData = require('../../models/TrackedData');
const User = require('../../models/User');

describe('Mongoose schema options and measurement types', () => {
    test.each([
        Event,
        Goal,
        RemoteDashboardChart,
        Tag,
        Track,
        TrackDataSeries,
        TrackedData,
        User,
    ])('%s disables the default version key', (model) => {
        expect(model.schema.options.versionKey).toBe(false);
    });

    test.each([
        [User, ['height', 'weight', 'currentBodyFatPct', 'activityLevel', 'dailyCalorieIntake', 'wrist', 'ankle']],
        [Goal, ['targetValue', 'targetValue2', 'currentValue']],
        [Track, ['initialWeight', 'initialBodyFatPct']],
        [TrackedData, ['value']],
    ])('%s stores decimal-capable values as BSON doubles', (model, fields) => {
        fields.forEach((field) => {
            expect(model.schema.path(field).instance).toBe('Double');
        });
    });

    test('serializes a double measurement as a JSON number', () => {
        const goal = new Goal({ targetValue: 61.4 });
        expect(JSON.parse(JSON.stringify(goal)).targetValue).toBe(61.4);
    });

    test('does not define the removed goal params field', () => {
        expect(Goal.schema.path('params')).toBeUndefined();
    });

    test('does not store a display name on goals', () => {
        expect(Goal.schema.path('name')).toBeUndefined();
    });

    test('does not define goal target fields on the user profile', () => {
        expect(User.schema.path('targetWeight')).toBeUndefined();
        expect(User.schema.path('targetBodyFatPct')).toBeUndefined();
    });
});
