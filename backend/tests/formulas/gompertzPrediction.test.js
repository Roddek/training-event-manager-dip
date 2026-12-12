const {
    calculateCurrentLeanBodyMass,
    generateGompertzData,
} = require('../../formulas/gompertzPrediction');

describe('Gompertz muscle-growth prediction', () => {
    test('generates monthly values from the starting lean mass toward the maximum', () => {
        const initialCurrentLBM = calculateCurrentLeanBodyMass(80, 25);
        const { data, parameters } = generateGompertzData({
            initialCurrentLBM,
            maxLBM: 80,
            experienceLevel: 1,
            startDate: '2025-01-01T00:00:00.000Z',
            months: 48,
            stepMonths: 1,
        });

        expect(data).toHaveLength(49);
        expect(data[0]).toMatchObject({
            month: 0,
            value: initialCurrentLBM,
        });
        expect(data[12].value).toBeGreaterThan(initialCurrentLBM);
        expect(data[12].value).toBeLessThan(parameters.maxLBM);
    });

    test('rejects an invalid experience level', () => {
        expect(() => generateGompertzData({
            initialCurrentLBM: 60,
            maxLBM: 80,
            experienceLevel: 5,
            months: 12,
            stepMonths: 1,
        })).toThrow('Invalid experience level.');
    });
});
