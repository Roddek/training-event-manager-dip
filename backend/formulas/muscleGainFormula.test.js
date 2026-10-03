const {
    LYLE_GROWTH_RATE_REFERENCES,
    numericalDerivative,
    gompertz,
    gompertzGrowthRate,
    getTrainingLevelByGrowthRate,
} = require('./muscleGainFormula');

describe('Gompertz muscle growth model', () => {
    test('calculates the Gompertz function in months', () => {
        expect(gompertz(0, 100, 1, 0.1)).toBeCloseTo(36.7879, 4);
    });

    test('calculates a central numerical derivative', () => {
        expect(numericalDerivative((x) => x ** 2, 3)).toBeCloseTo(6, 6);
    });

    test('calculates Gompertz growth rate in kg LBM per month', () => {
        const t = 4;
        const A = 100;
        const B = 2;
        const k = 0.2;
        const expected = A * B * k * Math.exp(-k * t) * Math.exp(-B * Math.exp(-k * t));

        expect(gompertzGrowthRate(t, A, B, k)).toBeCloseTo(expected, 6);
    });

    test('uses Lyle growth-rate thresholds for training levels', () => {
        expect(getTrainingLevelByGrowthRate(LYLE_GROWTH_RATE_REFERENCES.BEGINNER)).toBe('Beginner');
        expect(getTrainingLevelByGrowthRate(LYLE_GROWTH_RATE_REFERENCES.INTERMEDIATE)).toBe('Beginner');
        expect(getTrainingLevelByGrowthRate(0.4999)).toBe('Intermediate');
        expect(getTrainingLevelByGrowthRate(LYLE_GROWTH_RATE_REFERENCES.ADVANCED)).toBe('Intermediate');
        expect(getTrainingLevelByGrowthRate(0.2499)).toBe('Advanced');
        expect(getTrainingLevelByGrowthRate(LYLE_GROWTH_RATE_REFERENCES.PRO_ELITE)).toBe('Advanced');
        expect(getTrainingLevelByGrowthRate(0.0999)).toBe('Pro/Elite');
    });

    test('accepts the persisted user profile field names', () => {
        const result = require('./muscleGainFormula').calculateMonthsToGainMuscle(
            new Date('2027-09-30T00:00:00.000Z'),
            62,
            {
                height: 160,
                weight: 61,
                currentBodyFatPct: 12,
                wrist: 15,
                ankle: 22,
                experienceLevel: 4,
            },
            10
        );

        expect(result.message).not.toBe(
            'Insufficient data for genetic potential checks. Please provide at least height and body fat percentage on Profile screen.'
        );
    });
});