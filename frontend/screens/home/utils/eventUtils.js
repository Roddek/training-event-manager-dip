import { HEX_COLOR_REGEX } from '@/shared/constants/constants';

export function normalizeHexColor(value, fallback) {
    if (typeof value !== 'string') {
        return fallback;
    }

    const trimmed = value.trim();
    return HEX_COLOR_REGEX.test(trimmed) ? trimmed : fallback;
}

export function toDateKey(date) {
    return date.toISOString().split('T')[0];
}

export function normalizeEventDateKey(value, toDateKeyFn) {
    if (!value) {
        return null;
    }

    if (typeof value === 'string') {
        return value.split('T')[0];
    }

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return toDateKeyFn(value);
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : toDateKeyFn(parsed);
}

export function buildDayMetaFromEvents(events, normalizeDateKey, fallbackColor) {
    if (!Array.isArray(events)) {
        return {};
    }

    return events.reduce((acc, event) => {
        if (!event || !event.date) {
            return acc;
        }

        const dateKey = normalizeDateKey(event.date);
        if (!dateKey) {
            return acc;
        }

        acc[dateKey] = {
            label: event.name ?? '',
            color: event.tag?.color ?? fallbackColor,
        };
        return acc;
    }, {});
}
