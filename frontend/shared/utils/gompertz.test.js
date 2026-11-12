import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    calculateMonthPosition,
    generateGompertzData,
} from './gompertz';

describe('Gompertz chart data', () => {
    test('calculates lean body mass from weight and body fat percentage', () => {
        expect(calculateCurrentLeanBodyMass(80, 20)).toBe(64);
    });

    test('rejects invalid experience levels and model parameters', () => {
        expect(() => generateGompertzData({
            initialCurrentLBM: 60,
            maxLBM: 70,
            experienceLevel: 9,
            startDate: '2026-01-01',
        })).toThrow('Invalid experience level.');

        expect(() => generateGompertzData({
            initialCurrentLBM: 70,
            maxLBM: 60,
            experienceLevel: 1,
            startDate: '2026-01-01',
        })).toThrow('Current LBM must be positive and below maximum LBM.');
    });

    test('generates a monotonic series with a final unlabeled point', () => {
        const result = generateGompertzData({
            initialCurrentLBM: 60,
            maxLBM: 70,
            experienceLevel: 2,
            startDate: '2026-01-01',
            months: 6,
            stepMonths: 1,
        });

        expect(result.data).toHaveLength(7);
        expect(result.data[0].value).toBeCloseTo(60, 8);
        expect(result.data.at(-1).label).toBe('');
        expect(result.data[6].value).toBeGreaterThan(result.data[0].value);
        expect(result.parameters.currentGrowthRate).toBeCloseTo(0.5, 8);
    });

    test('positions dates by whole months and day fraction', () => {
        expect(calculateMonthPosition(
            '2026-03-16T00:00:00.000Z',
            '2026-01-01T00:00:00.000Z',
        )).toBeCloseTo(2.4839, 3);
        expect(calculateMonthPosition('invalid', '2026-01-01')).toBe(0);
    });

    test('calculates the maximum possible muscle mass from body measurements', () => {
        expect(calculateMaxPossibleMuscleMass(180, 17, 24, 15)).toBeGreaterThan(0);
    });
});
