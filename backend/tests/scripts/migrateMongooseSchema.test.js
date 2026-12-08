const {
    mapEtaToFields,
    validateAliases,
    validateGoalParams,
    validateGoalName,
    getLegacyTrackInitialWeight,
} = require('../../scripts/migrateMongooseSchema');

describe('Mongoose schema migration helpers', () => {
    test('splits the supported ETA result fields', () => {
        expect(mapEtaToFields({
            message: 'A result',
            isRealistic: false,
            additionalInfo: 'More context',
            explanation: 'Why',
        })).toEqual({
            message: 'A result',
            isRealistic: false,
            etaAdditionalInfo: 'More context',
            etaExplanation: 'Why',
        });
    });

    test('rejects unknown ETA properties rather than dropping them', () => {
        expect(() => mapEtaToFields({ message: 'A result', details: { score: 1 } }))
            .toThrow('unrecognized goal eta fields');
    });

    test('only accepts exact duplicate user measurement aliases', () => {
        expect(() => validateAliases({ ankle: 24, ankleCm: 24 })).not.toThrow();
        expect(() => validateAliases({ ankle: 24, ankleCm: 25 }))
            .toThrow('not an exact duplicate');
        expect(() => validateAliases({ ankleCm: 24 }))
            .toThrow('not an exact duplicate');
    });

    test('only removes empty or null goal params', () => {
        expect(() => validateGoalParams({ params: {} })).not.toThrow();
        expect(() => validateGoalParams({ params: null })).not.toThrow();
        expect(() => validateGoalParams({ params: { exerciseType: 'SQUAT' } }))
            .toThrow('non-empty goal params');
    });

    test('only removes supported goal names when they match their type', () => {
        expect(() => validateGoalName({ type: 'WEIGHT_LOSS', name: 'Fat loss' })).not.toThrow();
        expect(() => validateGoalName({ type: 'MUSCLE_GAIN', name: 'Muscle gain' })).not.toThrow();
        expect(() => validateGoalName({ type: 'WEIGHT_LOSS', name: 'Custom goal' }))
            .toThrow('custom name for a supported goal type');
    });

    test('converts legacy muscle LBM and fat weight to the shared initial weight', () => {
        expect(getLegacyTrackInitialWeight({
            chartType: 'muscle',
            initialLBM: 60,
            initialBodyFatPct: 25,
        })).toBe(80);
        expect(getLegacyTrackInitialWeight({
            chartType: 'fat',
            initialWeightKg: 80,
        })).toBe(80);
    });

    test('rejects legacy muscle LBM when its original body-fat percentage is unavailable', () => {
        expect(() => getLegacyTrackInitialWeight({
            chartType: 'muscle',
            initialLBM: 60,
            initialBodyFatPct: null,
        })).toThrow('Cannot derive initial weight from a legacy muscle track');
    });
});
