import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/theme';
import styles from '@/constants/styles';
import { HEX_COLOR_REGEX } from '@/constants/constants';

export function WeeklyView({ currentDate, events, openInfoModal, openAddEventModal, normalizeHexColor }) {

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


  const currentWeekStart = useMemo(() => getStartOfWeek(parseDateKey(currentDate)), [currentDate]);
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
    return `${startKey} – ${endKey}`;
  }, [presentedWeekStart]);

  const isCurrentWeekPresented =
    formatDate(presentedWeekStart) === formatDate(currentWeekStart);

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
    <View style={[styles.calendar.container, weeklyStyles.container]}>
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
          <Pressable
            key={dateKey}
            style={[weeklyStyles.dayRow, isCurrentDay && weeklyStyles.currentDayRow]}
            onPress={() => openInfoModal?.(primaryEventLabel, dateKey)}
            onLongPress={() => openAddEventModal?.(primaryEventLabel, dateKey)}
            delayLongPress={350}
          >
            <View style={weeklyStyles.dayHeader}>
              <Text style={[weeklyStyles.weekdayText, isCurrentDay && weeklyStyles.currentDayText]}>
                {getDayLabelByDate(date)}
              </Text>
              <Text style={[weeklyStyles.dateText, isCurrentDay && weeklyStyles.currentDayText]}>
                {dateKey}
              </Text>
            </View>

            {dayEvents.length === 0 ? (
              <Text style={weeklyStyles.noEventsText}>—</Text>
            ) : (
              <View style={weeklyStyles.eventsColumn}>
                {dayEvents.map((event, idx) => {
                  const eventName = event?.name ?? '';
                  const tagName = event?.tag?.name ?? '';
                  const tagColor = normalizeHexColor(event?.tag?.color);

                  return (
                    <View key={`${dateKey}-${idx}`} style={weeklyStyles.eventRow}>
                      <View style={[weeklyStyles.tagDot, { backgroundColor: tagColor }]} />
                      <View>
                        <Text style={weeklyStyles.eventNameText}>
                          {eventName}
                        </Text>
                        <Text style={weeklyStyles.tagNameText}>
                          {tagName}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const weeklyStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navIconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.unitBadgeBg,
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
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Colors.unitBadgeBg,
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
  dayRow: {
    height: 73,
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    overflow: 'hidden',
  },
  currentDayRow: {
    borderColor: Colors.currentDay,
    borderWidth: 1,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  weekdayText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.black,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.subtitle,
  },
  currentDayText: {
    color: Colors.currentDay,
  },
  noEventsText: {
    fontSize: 12,
    color: Colors.subtitle,
  },
  eventsColumn: {
    gap: 8,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tagDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  eventNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.title,
  },
  tagNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.subtitle,
  },
});
