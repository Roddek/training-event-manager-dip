import { describe, expect, it } from '@jest/globals';
import {
    calculateRestingMetabolicRate,
    generateThomasMartinHeymsfieldData,
} from '@/shared/utils/thomasMartinHeymsfield';

const initialWeightKg = 80;
const ageYears = 30;
const activityMultiplier = 1.5;
const initialRmr = calculateRestingMetabolicRate({
    weightKg: initialWeightKg,
    ageYears,
    isMale: true,
});
const tdee = initialRmr * activityMultiplier;

function generatePrediction(dailyCalorieDeficit) {
    return generateThomasMartinHeymsfieldData({
        initialWeightKg,
        currentBodyFatPct: 25,
        ageYears,
        isMale: true,
        activityMultiplier,
        dailyCalorieIntake: tdee - dailyCalorieDeficit,
        startDate: '2025-01-01T00:00:00.000Z',
        months: 12,
        stepDays: 1,
    });
}

describe('Wishnofsky weight-loss prediction', () => {
    it('predicts 5 kg of loss after 77 days at a 500 kcal daily deficit', () => {
        const { data, parameters } = generatePrediction(500);
        const point = data.find((item) => item.day === 77);

        expect(parameters.dailyCalorieDeficit).toBeCloseTo(500);
        expect(point.weightKg).toBeCloseTo(initialWeightKg - 5);
        expect(point.value).toBe(point.weightKg);
    });

    it('predicts 10 kg of loss after 154 days at a 500 kcal daily deficit', () => {
        const { data } = generatePrediction(500);
        const point = data.find((item) => item.day === 154);

        expect(point.weightKg).toBeCloseTo(initialWeightKg - 10);
    });

    it('reaches at least 5 kg of loss on day 39 at a 1000 kcal daily deficit', () => {
        const { data } = generatePrediction(1000);
        const day38 = data.find((item) => item.day === 38);
        const day39 = data.find((item) => item.day === 39);

        expect(initialWeightKg - day38.weightKg).toBeLessThan(5);
        expect(initialWeightKg - day39.weightKg).toBeGreaterThanOrEqual(5);
    });

    it.each([0, -1])(
        'rejects a daily calorie deficit of %s',
        (dailyCalorieDeficit) => {
            expect(() => generatePrediction(dailyCalorieDeficit)).toThrow(
                'A positive daily calorie deficit is required to predict weight loss.',
            );
        },
    );
});
