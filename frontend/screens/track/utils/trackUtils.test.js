jest.mock('@/shared/constants/theme', () => ({
    Colors: { currentDay: '#64748b' },
}));

import { Colors } from '@/shared/constants/theme';
import { getDateKey, normalizeChartColor } from './trackUtils';

describe('track chart utilities', () => {
    test('normalizes date-only and timestamp values to a stable UTC key', () => {
        expect(getDateKey('2026-04-05')).toBe('2026-04-05');
        expect(getDateKey('2026-04-05T23:30:00.000Z')).toBe('2026-04-05');
        expect(getDateKey('not-a-date')).toBeNull();
        expect(getDateKey(null)).toBeNull();
    });

    test('accepts valid hex chart colors and falls back for invalid values', () => {
        expect(normalizeChartColor('  #abc ')).toBe('#abc');
        expect(normalizeChartColor('#123456')).toBe('#123456');
        expect(normalizeChartColor('rgb(1, 2, 3)')).toBe(Colors.currentDay);
        expect(normalizeChartColor(undefined)).toBe(Colors.currentDay);
    });
});
