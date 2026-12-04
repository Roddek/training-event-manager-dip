const {
    mapEtaToFields,
    validateAliases,
    validateGoalParams,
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
});
