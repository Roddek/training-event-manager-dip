const {
    ACTIVITY_LEVELS,
    calculateMonthsToLoseWeight,
} = require('../../formulas/fatLossFormula');

const NOW = new Date('2026-01-01T00:00:00.000Z');

function getProfile(overrides = {}) {
    return {
        height: 180,
        weightKg: 80,
        weight: 80,
        age: 30,
        isMale: true,
        activityLevel: 2,
        ...overrides,
    };
}

describe('calculateMonthsToLoseWeight', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(NOW);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('returns success when the target weight is already achieved', () => {
        expect(calculateMonthsToLoseWeight(80, new Date('2026-04-01T00:00:00.000Z'), getProfile())).toEqual({
            isRealistic: true,
            message: 'No weight loss required, your goal is already achieved!',
        });
    });

    test('rejects a target date in the past', () => {
        expect(calculateMonthsToLoseWeight(70, new Date('2025-12-31T00:00:00.000Z'), getProfile())).toEqual({
            isRealistic: false,
            message: 'Target date must be in the future.',
        });
    });

    test('reports all missing or invalid profile fields', () => {
        expect(calculateMonthsToLoseWeight(70, new Date('2026-04-01T00:00:00.000Z'), {
            weightKg: 80,
            isMale: undefined,
            activityLevel: 9,
        })).toEqual({
            isRealistic: false,
            message: 'Missing required user profile fields: Height, Age, Sex, Valid Activity Level (0-4)',
        });
    });

    test('rejects a plan whose intake would be below RMR', () => {
        const result = calculateMonthsToLoseWeight(
            70,
            new Date('2026-01-15T00:00:00.000Z'),
            getProfile(),
        );

        expect(result.isRealistic).toBe(false);
        expect(result.message).toMatch(/below your estimated RMR/);
        expect(result.explanation).toContain('more gradual weight loss timeline');
    });

    test('accepts a realistic plan using the Alan Aragon fallback', () => {
        const result = calculateMonthsToLoseWeight(
            70,
            new Date('2026-04-11T00:00:00.000Z'),
            getProfile(),
        );

        expect(result).toEqual({
            isRealistic: true,
            message: 'Your goal is realistic and well targeted',
            additionalInfo: '',
        });
    });

    test('uses body fat percentage with the Alpert calculation', () => {
        const result = calculateMonthsToLoseWeight(
            70,
            new Date('2026-04-11T00:00:00.000Z'),
            getProfile({ currentBodyFatPct: 20 }),
        );

        expect(result.isRealistic).toBe(true);
        expect(result.message).toBe('Your goal is realistic and well targeted');
    });

    test('returns the almost-realistic result when the deadline is slightly early', () => {
        const result = calculateMonthsToLoseWeight(
            70,
            new Date('2026-03-25T00:00:00.000Z'),
            getProfile(),
        );

        expect(result.isRealistic).toBe(false);
        expect(result.message).toMatch(/^Your goal is almost realistic/);
    });

    test('returns the too-pessimistic result when the deadline is much later', () => {
        const result = calculateMonthsToLoseWeight(
            70,
            new Date('2026-08-01T00:00:00.000Z'),
            getProfile(),
        );

        expect(result).toEqual(expect.objectContaining({
            isRealistic: true,
            message: expect.stringContaining('too pessimistic'),
        }));
    });

    test('accepts every configured activity level', () => {
        for (const activityLevel of Object.keys(ACTIVITY_LEVELS)) {
            const result = calculateMonthsToLoseWeight(
                79,
                new Date('2026-04-11T00:00:00.000Z'),
                getProfile({ activityLevel: Number(activityLevel) }),
            );

            expect(result.isRealistic).toBe(true);
        }
    });
});
