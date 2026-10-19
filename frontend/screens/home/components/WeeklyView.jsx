import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';
import { EventDayRow } from '@/screens/home/components/EventDayRow';
import { formatDateYMD } from '@/shared/constants/date';

const weeklyStyles = StyleSheet.create({
    card: {
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: Colors.card,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 5,
    },
    container: {
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 10,
    },
    navIconButton: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navIconText: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.title,
        lineHeight: 20,
    },
    navCenter: {
        flex: 1,
        alignItems: 'center',
    },
    navLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: Colors.title,
    },
    navThisWeekButton: {
        marginTop: 0,
        paddingHorizontal: 10,
        paddingVertical: 0,
        borderRadius: 999,
        backgroundColor: Colors.white,
    },
    navThisWeekButtonDisabled: {
        backgroundColor: 'transparent',
    },
    navThisWeekText: {
        fontSize: 12,
        fontWeight: '700',
        color: Colors.buttonPrimary,
    },
    navThisWeekTextDisabled: {
        color: Colors.subtitle,
    },
});

const parseToTwoDigits = (value) => String(value).padStart(2, '0');
const parseDateKey = (dateKey) => new Date(`${dateKey}T00:00:00`);

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = parseToTwoDigits(date.getMonth() + 1);
    const day = parseToTwoDigits(date.getDate());
    return `${year}-${month}-${day}`;
};

const addDays = (date, amount) => {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
};

const getStartOfWeek = (date) => {
    // JS: Sunday=0 ... Saturday=6
    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    return addDays(date, diff);
};

const getDayLabelByDate = (date) => {
    const labels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return labels[date.getDay()];
};

export function WeeklyView({
    currentDate,
    events,
    openInfoModal,
    openAddEventModal,
    normalizeHexColor,
}) {
    const currentWeekStart = useMemo(
        () => getStartOfWeek(parseDateKey(currentDate)),
        [currentDate],
    );
    const [presentedWeekStart, setPresentedWeekStart] = useState(() => currentWeekStart);

    useEffect(() => {
        setPresentedWeekStart(currentWeekStart);
    }, [currentWeekStart]);

    const weekDays = useMemo(() => {
        return Array.from({ length: 7 }, (_, idx) => addDays(presentedWeekStart, idx));
    }, [presentedWeekStart]);

    const weekRangeLabel = useMemo(() => {
        const startKey = formatDate(presentedWeekStart);
        const endKey = formatDate(addDays(presentedWeekStart, 6));
        return `${formatDateYMD(startKey)} – ${formatDateYMD(endKey)}`;
    }, [presentedWeekStart]);

    const isCurrentWeekPresented = formatDate(presentedWeekStart) === formatDate(currentWeekStart);

    const eventsByDate = useMemo(() => {
        const list = Array.isArray(events) ? events : [];
        return list.reduce((acc, event) => {
            const dateKey = event?.date;
            if (!dateKey) {
                return acc;
            }

            if (!acc[dateKey]) {
                acc[dateKey] = [];
            }
            acc[dateKey].push(event);
            return acc;
        }, {});
    }, [events]);

    return (
        <View style={[weeklyStyles.card, weeklyStyles.container]}>
            <View style={weeklyStyles.navRow}>
                <Pressable
                    accessibilityRole="button"
                    style={weeklyStyles.navIconButton}
                    onPress={() => setPresentedWeekStart((prev) => addDays(prev, -7))}
                >
                    <Text style={weeklyStyles.navIconText}>‹</Text>
                </Pressable>

                <View style={weeklyStyles.navCenter}>
                    <Text style={weeklyStyles.navLabel} numberOfLines={1}>
                        {weekRangeLabel}
                    </Text>
                    <Pressable
                        accessibilityRole="button"
                        style={[
                            weeklyStyles.navThisWeekButton,
                            isCurrentWeekPresented && weeklyStyles.navThisWeekButtonDisabled,
                        ]}
                        onPress={() => setPresentedWeekStart(currentWeekStart)}
                        disabled={isCurrentWeekPresented}
                    >
                        <Text
                            style={[
                                weeklyStyles.navThisWeekText,
                                isCurrentWeekPresented && weeklyStyles.navThisWeekTextDisabled,
                            ]}
                        >
                            Jump to present
                        </Text>
                    </Pressable>
                </View>

                <Pressable
                    accessibilityRole="button"
                    style={weeklyStyles.navIconButton}
                    onPress={() => setPresentedWeekStart((prev) => addDays(prev, 7))}
                >
                    <Text style={weeklyStyles.navIconText}>›</Text>
                </Pressable>
            </View>

            {weekDays.map((date) => {
                const dateKey = formatDate(date);
                const isCurrentDay = dateKey === currentDate;
                const dayEvents = eventsByDate[dateKey] ?? [];
                const primaryEventLabel = dayEvents[0]?.name ?? '—';

                return (
                    <EventDayRow
                        key={dateKey}
                        dateKey={dateKey}
                        weekdayLabel={getDayLabelByDate(date)}
                        isCurrentDay={isCurrentDay}
                        dayEvents={dayEvents}
                        normalizeHexColor={normalizeHexColor}
                        onPress={() => openInfoModal?.(primaryEventLabel, dateKey)}
                        onLongPress={() => openAddEventModal?.(primaryEventLabel, dateKey)}
                    />
                );
            })}
        </View>
    );
}
