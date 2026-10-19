import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';
import { EventDayRow } from '@/screens/home/components/EventDayRow';
import { formatDateYMD } from '@/shared/constants/date';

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

const listStyles = StyleSheet.create({
    card: {
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: Colors.card,
        marginBottom: 16,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 5,
    },
    container: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        flex: 1,
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingBottom: 72,
    },
    weekHeaderRow: {
        backgroundColor: Colors.card,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: 'rgba(15, 23, 42, 0.06)',
    },
    weekHeaderText: {
        fontSize: 13,
        fontWeight: '800',
        color: Colors.title,
    },
    fab: {
        position: 'absolute',
        right: 14,
        bottom: 14,
        paddingHorizontal: 14,
        height: 40,
        borderRadius: 999,
        backgroundColor: Colors.buttonPrimary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 6,
    },
    fabText: {
        color: Colors.white,
        fontSize: 13,
        fontWeight: '800',
    },
});

export function ListView({
    currentDate,
    events,
    openInfoModal,
    openAddEventModal,
    normalizeHexColor,
}) {
    const listRef = useRef(null);
    const contentHeightRef = useRef(0);
    const viewportHeightRef = useRef(0);
    const didInitialScrollRef = useRef(false);
    const lastMaxOffsetRef = useRef(null);
    const stableMaxOffsetCountRef = useRef(0);
    const [showFab, setShowFab] = useState(false);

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

    const currentWeekStartKey = useMemo(() => {
        return formatDate(getStartOfWeek(parseDateKey(currentDate)));
    }, [currentDate]);

    const listItems = useMemo(() => {
        const list = Array.isArray(events) ? events : [];

        const weekStartKeys = new Set();
        weekStartKeys.add(currentWeekStartKey);

        for (const event of list) {
            const dateKey = event?.date;
            if (!dateKey) {
                continue;
            }

            const weekStart = getStartOfWeek(parseDateKey(dateKey));
            weekStartKeys.add(formatDate(weekStart));
        }

        const otherKeys = Array.from(weekStartKeys)
            .filter((key) => key !== currentWeekStartKey)
            .sort((a, b) => a.localeCompare(b));

        const orderedWeekKeys = [...otherKeys, currentWeekStartKey];

        const items = [];
        for (const weekStartKey of orderedWeekKeys) {
            const weekStartDate = parseDateKey(weekStartKey);
            const weekEndKey = formatDate(addDays(weekStartDate, 6));

            const dayItems = [];
            for (let idx = 0; idx < 7; idx += 1) {
                const dayDate = addDays(weekStartDate, idx);
                const dateKey = formatDate(dayDate);
                const dayEvents = eventsByDate[dateKey] ?? [];

                if (dayEvents.length === 0) {
                    continue;
                }

                dayItems.push({
                    type: 'day',
                    dateKey,
                    weekdayLabel: getDayLabelByDate(dayDate),
                    isCurrentDay: dateKey === currentDate,
                    dayEvents,
                });
            }

            const shouldIncludeWeek = weekStartKey === currentWeekStartKey || dayItems.length > 0;
            if (!shouldIncludeWeek) {
                continue;
            }

            items.push({
                type: 'weekHeader',
                weekStartKey,
                label: `${formatDateYMD(weekStartKey)} – ${formatDateYMD(weekEndKey)}`,
            });

            items.push(...dayItems);
        }

        return items;
    }, [currentDate, currentWeekStartKey, events, eventsByDate]);

    const stickyHeaderIndices = useMemo(() => {
        const indices = [];
        for (let idx = 0; idx < listItems.length; idx += 1) {
            if (listItems[idx]?.type === 'weekHeader') {
                indices.push(idx);
            }
        }
        return indices;
    }, [listItems]);

    const scrollToBottom = (animated) => {
        const viewportHeight = viewportHeightRef.current;
        const contentHeight = contentHeightRef.current;
        const maxOffset = Math.max(contentHeight - viewportHeight, 0);

        setShowFab(false);
        listRef.current?.scrollToOffset({ offset: maxOffset, animated });
    };

    const tryInitialScrollToBottom = () => {
        if (didInitialScrollRef.current) {
            return;
        }

        if (viewportHeightRef.current <= 0 || contentHeightRef.current <= 0) {
            return;
        }

        const maxOffset = Math.max(contentHeightRef.current - viewportHeightRef.current, 0);
        const lastMaxOffset = lastMaxOffsetRef.current;

        if (typeof lastMaxOffset === 'number' && Math.abs(maxOffset - lastMaxOffset) <= 1) {
            stableMaxOffsetCountRef.current += 1;
        } else {
            stableMaxOffsetCountRef.current = 0;
        }

        lastMaxOffsetRef.current = maxOffset;

        // Ensure layout is applied before scrolling.
        requestAnimationFrame(() => {
            listRef.current?.scrollToOffset({ offset: maxOffset, animated: false });
        });

        // Mark "done" only after we saw a stable bottom at least twice, and data is loaded.
        if (stableMaxOffsetCountRef.current >= 1 && Array.isArray(events) && listItems.length > 0) {
            didInitialScrollRef.current = true;
        }
    };

    const scrollToPresentWeek = () => {
        scrollToBottom(true);
    };

    return (
        <View style={[listStyles.card, listStyles.container]}>
            <FlatList
                ref={listRef}
                style={listStyles.list}
                data={listItems}
                stickyHeaderIndices={stickyHeaderIndices}
                keyExtractor={(item) => {
                    if (item.type === 'weekHeader') {
                        return `week-${item.weekStartKey}`;
                    }
                    return `day-${item.dateKey}`;
                }}
                renderItem={({ item }) => {
                    if (item.type === 'weekHeader') {
                        return (
                            <View style={listStyles.weekHeaderRow}>
                                <Text style={listStyles.weekHeaderText} numberOfLines={1}>
                                    {item.label}
                                </Text>
                            </View>
                        );
                    }

                    const primaryEventLabel = item.dayEvents?.[0]?.name ?? '—';

                    return (
                        <EventDayRow
                            dateKey={item.dateKey}
                            weekdayLabel={item.weekdayLabel}
                            isCurrentDay={item.isCurrentDay}
                            dayEvents={item.dayEvents}
                            normalizeHexColor={normalizeHexColor}
                            onPress={() => openInfoModal?.(primaryEventLabel, item.dateKey)}
                            onLongPress={() => openAddEventModal?.(primaryEventLabel, item.dateKey)}
                        />
                    );
                }}
                contentContainerStyle={listStyles.listContent}
                onLayout={(e) => {
                    viewportHeightRef.current = e.nativeEvent.layout.height;
                    tryInitialScrollToBottom();
                }}
                onContentSizeChange={(_, height) => {
                    contentHeightRef.current = height;
                    tryInitialScrollToBottom();
                }}
                onScroll={(e) => {
                    if (!didInitialScrollRef.current) {
                        return;
                    }

                    const offsetY = e.nativeEvent.contentOffset.y;
                    const maxOffset = Math.max(
                        contentHeightRef.current - viewportHeightRef.current,
                        0,
                    );
                    const shouldShow = maxOffset > 0 && offsetY < maxOffset - 16;
                    setShowFab(shouldShow);
                }}
                scrollEventThrottle={16}
            />

            {showFab && (
                <Pressable
                    accessibilityRole="button"
                    style={listStyles.fab}
                    onPress={scrollToPresentWeek}
                >
                    <Text style={listStyles.fabText}>Jump to present</Text>
                </Pressable>
            )}
        </View>
    );
}
