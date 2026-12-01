const {
    EliteStrengthLimits,
    calculateEpley1RM,
    validate1RMGoal,
} = require('../../formulas/strengthFormula');

describe('calculateEpley1RM', () => {
    test('returns the lifted weight for a one-rep maximum', () => {
        expect(calculateEpley1RM(100, 1)).toBe(100);
    });

    test('calculates and rounds an estimated one-rep maximum', () => {
        expect(calculateEpley1RM(100, 10)).toBe(133);
        expect(calculateEpley1RM(82.5, 5)).toBe(96);
    });
});

describe('validate1RMGoal', () => {
    test('contains the configured elite strength limits', () => {
        expect(EliteStrengthLimits).toMatchObject({
            BENCH_PRESS: 2.5,
            SQUAT: 3.5,
            DEADLIFT: 4,
        });
    });

    test('accepts an exercise without an absolute limit', () => {
        expect(validate1RMGoal(80, 100, 'BICEP_CURL')).toEqual({
            isRealistic: true,
            message: 'Exercise not tracked for absolute biological limits. Goal accepted.',
        });
    });

    test('accepts a target exactly at the elite limit', () => {
        expect(validate1RMGoal(80, 200, 'BENCH_PRESS')).toEqual({
            isRealistic: true,
            message: 'Your strength goal is within natural human biomechanical limits!',
        });
    });

    test('rejects a target above the elite limit with an explanation', () => {
        expect(validate1RMGoal(80, 201, 'BENCH_PRESS')).toEqual({
            isRealistic: false,
            message: 'Biomechanial limitation: A 201 kg bench press at a body weight of 80 kg is beyond raw elite human limits.',
            explanation: "The world's most elite athletes top out at roughly 2.5x bodyweight for this lift. Your goal would require lifting 2.5x your body weight. Please lower your target.",
        });
    });
});
