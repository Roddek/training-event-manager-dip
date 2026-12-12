import { describe, expect, it } from '@jest/globals';
import { getGompertzChartData } from '@/shared/utils/predictionChartData';

const data = Array.from({ length: 49 }, (_, month) => ({ month, value: 60 + month }));

describe('Gompertz chart range formatting', () => {
    it('limits points and formats labels for the selected range', () => {
        const points = getGompertzChartData(
            data,
            12,
            '2025-02-01T00:00:00.000Z',
        );

        expect(points).toHaveLength(13);
        expect(points[0]).toMatchObject({ monthName: 'Feb', label: 'Feb' });
        expect(points[1].label).toBe('');
        expect(points[2].label).toBe('Apr');
        expect(points.at(-1).label).toBe('');
    });
});
