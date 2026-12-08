import { HEX_COLOR_REGEX } from '@/shared/constants/constants';
import { Colors } from '@/shared/constants/theme';

export function getDateKey(value) {
    if (!value) {
        return null;
    }

    if (typeof value === 'string') {
        const dateOnly = value.match(/^\d{4}-\d{2}-\d{2}/);
        if (dateOnly) {
            return dateOnly[0];
        }
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

export function normalizeChartColor(value) {
    if (typeof value !== 'string') {
        return Colors.currentDay;
    }

    const color = value.trim();
    return HEX_COLOR_REGEX.test(color) ? color : Colors.currentDay;
}

export function buildBodyCompositionTrackUpdate(initialWeight, initialBodyFatPct) {
    return { initialWeight, initialBodyFatPct };
}
