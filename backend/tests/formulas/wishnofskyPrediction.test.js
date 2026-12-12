const {
    calculateRMR,
    calculateTDEE,
} = require('../../formulas/fatLossFormula');
const { generateWishnofskyData } = require('../../formulas/wishnofskyPrediction');

const inputs = {
    initialWeightKg: 80,
    currentBodyFatPct: 25,
    heightCm: 175,
    ageYears: 30,
    isMale: true,
    activityMultiplier: 1.55,
    dailyCalorieIntake: 2000,
    startDate: '2026-01-01T00:00:00.000Z',
};

describe('Wishnofsky weight-loss prediction', () => {
    test('recalculates RMR, TDEE, and deficit as weight decreases each day', () => {
        const { data, parameters } = generateWishnofskyData({
            ...inputs,
            months: 1,
            stepDays: 1,
        });

        const expectedInitialRmr = calculateRMR(
            inputs.initialWeightKg,
            inputs.heightCm,
            inputs.ageYears,
            inputs.isMale,
        );
        const rmrAtDayOne = calculateRMR(
            data[1].weightKg,
            inputs.heightCm,
            inputs.ageYears,
            inputs.isMale,
        );

        expect(parameters.initialRmr).toBeCloseTo(expectedInitialRmr);
        expect(parameters.initialTdee).toBeCloseTo(
            calculateTDEE(expectedInitialRmr, inputs.activityMultiplier),
        );
        expect(parameters.dailyCalorieDeficit).toBeCloseTo(
            parameters.initialTdee - inputs.dailyCalorieIntake,
        );
        expect(parameters.finalRmr).toBeLessThan(parameters.initialRmr);
        expect(parameters.finalTdee).toBeLessThan(parameters.initialTdee);
        expect(parameters.finalDailyCalorieDeficit)
            .toBeLessThan(parameters.dailyCalorieDeficit);
        expect(data[0].weightKg - data[1].weightKg).toBeCloseTo(
            parameters.dailyCalorieDeficit / 7700,
        );
        expect(data[1].weightKg - data[2].weightKg).toBeCloseTo(
            (calculateTDEE(rmrAtDayOne, inputs.activityMultiplier)
                - inputs.dailyCalorieIntake) / 7700,
        );
        expect(data.every((point, index) =>
            index === 0 || point.weightKg < data[index - 1].weightKg,
        )).toBe(true);
    });

    test('stops without generating a loss curve if the initial deficit is non-positive', () => {
        const rmr = calculateRMR(
            inputs.initialWeightKg,
            inputs.heightCm,
            inputs.ageYears,
            inputs.isMale,
        );
        const tdee = calculateTDEE(rmr, inputs.activityMultiplier);
        const result = generateWishnofskyData({
            ...inputs,
            dailyCalorieIntake: tdee,
        });

        expect(result.data).toEqual([]);
        expect(result.parameters.finalDailyCalorieDeficit).toBe(0);
    });

    test('keeps the forecast horizon while the positive deficit gradually decreases', () => {
        const initialRmr = calculateRMR(
            inputs.initialWeightKg,
            inputs.heightCm,
            inputs.ageYears,
            inputs.isMale,
        );
        const intake = calculateTDEE(initialRmr * 0.99, inputs.activityMultiplier);
        const result = generateWishnofskyData({
            ...inputs,
            dailyCalorieIntake: intake,
            months: 48,
            stepDays: 1,
        });

        expect(result.parameters.finalDailyCalorieDeficit).toBeGreaterThan(0);
        expect(result.parameters.finalDailyCalorieDeficit)
            .toBeLessThan(result.parameters.dailyCalorieDeficit);
        expect(result.data[result.data.length - 1].day)
            .toBe(Math.round(48 * 365 / 12));
    });

    test('stops at the initial fat-free mass and emits no later points', () => {
        const result = generateWishnofskyData({
            ...inputs,
            months: 48,
            stepDays: 7,
        });
        const finalPoint = result.data[result.data.length - 1];

        expect(finalPoint.fatMassKg).toBe(0);
        expect(finalPoint.weightKg).toBeCloseTo(finalPoint.ffmKg);
        expect(finalPoint.day).toBeLessThan(Math.round(48 * 365 / 12));
        expect(result.data.slice(0, -1).every((point) => point.fatMassKg > 0))
            .toBe(true);
    });

    test('preserves the output data fields and includes the final date outside the sampling interval', () => {
        const { data } = generateWishnofskyData({
            ...inputs,
            months: 1,
            stepDays: 7,
        });

        expect(data.map((point) => point.day)).toEqual([0, 7, 14, 21, 28, 30]);
        expect(data[data.length - 1].date).toBe('2026-01-31T00:00:00.000Z');
        expect(data.every((point) =>
            ['label', 'date', 'day', 'value', 'weightKg', 'fatMassKg', 'ffmKg']
                .every((field) => Object.hasOwn(point, field)),
        )).toBe(true);
        expect(data.every((point) => point.weightKg > 0 && point.ffmKg >= 0))
            .toBe(true);
    });
});
