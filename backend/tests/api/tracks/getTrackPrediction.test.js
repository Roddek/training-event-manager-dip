const getTrackPrediction = require('../../../api/tracks/getTrackPrediction');
const {
    calculateRMR,
    calculateTDEE,
} = require('../../../formulas/fatLossFormula');

const initialWeight = 80;
const age = 30;
const activityLevel = 1.55;

const track = {
    _id: { getTimestamp: () => new Date('2025-01-01T00:00:00.000Z') },
    chartType: 'fat',
    initialWeight,
    initialBodyFatPct: 25,
};

describe('getTrackPrediction', () => {
    test('generates the Wishnofsky fat-loss series from track and profile data', () => {
        const prediction = getTrackPrediction(track, {
            age,
            height: 175,
            activityLevel,
            dailyCalorieIntake: 2000,
        });

        expect(prediction.error).toBeNull();
        expect(prediction.parameters.dailyCalorieIntake).toBe(2000);
        expect(prediction.data[0].weightKg).toBeCloseTo(initialWeight);
        expect(prediction.data.find((point) => point.day === 77).weightKg).toBeLessThan(
            initialWeight,
        );
    });

    test('returns a validation error when a required profile input is missing', () => {
        const prediction = getTrackPrediction(track, {
            age,
            height: 175,
            activityLevel,
        });

        expect(prediction.data).toEqual([]);
        expect(prediction.error).toBe(
            'Enter an initial body weight and complete your body fat, height, age, activity level and daily calorie intake in your profile.',
        );
    });

    test('returns an empty prediction without an error when the intake removes the initial deficit', () => {
        const rmr = calculateRMR(initialWeight, 175, age, true);
        const prediction = getTrackPrediction(track, {
            age,
            height: 175,
            activityLevel,
            dailyCalorieIntake: calculateTDEE(rmr, activityLevel),
        });

        expect(prediction.data).toEqual([]);
        expect(prediction.error).toBeNull();
        expect(prediction.parameters.finalDailyCalorieDeficit).toBe(0);
    });

    test('rejects non-positive database values at the track API boundary', () => {
        const prediction = getTrackPrediction(track, {
            age,
            height: 175,
            activityLevel: 0,
            dailyCalorieIntake: 2000,
        });

        expect(prediction.data).toEqual([]);
        expect(prediction.error).toBe(
            'Your fat-loss prediction inputs must be greater than zero, and body-fat percentage must be between 0 and 100.',
        );
    });
});
