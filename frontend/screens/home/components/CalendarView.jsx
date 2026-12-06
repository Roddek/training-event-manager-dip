import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { Calendar } from 'react-native-calendars';
import { Colors } from '@/shared/constants/theme';
import { HEX_COLOR_REGEX } from '@/shared/constants/constants';
import { EventBarChart } from '@/shared/components/charts/EventBarChart';

const calendarViewStyles = StyleSheet.create({
  calendarCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.card,
    marginBottom: 8,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  dayContainer: {
    width: 42,
    height: 45,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  emptyDay: {
    width: 42,
    height: 45,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  currentDayContainer: {
    borderColor: Colors.currentDay,
    borderWidth: 1,
  },
  currentDayText: {
    color: Colors.currentDay,
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.black,
    textAlign: 'center',
  },
  dayLabel: {
    fontSize: 8,
    color: Colors.black,
    textAlign: 'center',
    width: '100%',
  },
  dayDisabled: {
    color: Colors.otherMonthDay,
  },
  chartCard: {
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.subtitle,
  },
});

export function CalendarView({
  currentDate,
  presentedMonth,
  events,
  dayMetaByDate,
  openInfoModal,
  openAddEventModal,
  setSelectedDate,
  normalizeHexColor,
}) {
    const { height: screenHeight } = useWindowDimensions();
    const [chartWidth, setChartWidth] = useState(0);
    const chartHeight = screenHeight * 0.18;
    const calendarHeight = screenHeight * 0.6;

    const buildEventFrequencyChartData = (events, presentedMonthInCalendar) => {
      if (!Array.isArray(events) || events.length === 0) {
        return [];
      }

      const uniqueEvents = new Map();
      events.forEach((event) => {
        const key = `${event.name}\u0000${event.date}\u0000${event.tag?.id || ''}`;
        if (!uniqueEvents.has(key)) {
          uniqueEvents.set(key, event);
        }
      });

      const counts = Array.from(uniqueEvents.values())
        .filter((event) => event?.date?.slice(0, 7) === presentedMonthInCalendar)
        .reduce((acc, event) => {
          const eventName = event.name || 'Unnamed event';
          if (!acc[eventName]) {
            const tagColor =
              typeof event.tag?.color === 'string' ? event.tag.color.trim() : '';
            acc[eventName] = {
              value: 0,
              color: HEX_COLOR_REGEX.test(tagColor ?? '') ? tagColor : Colors.currentDay,
            };
          }
          acc[eventName].value += 1;
          return acc;
        }, {});

      return Object.entries(counts).map(([eventName, count]) => ({
        value: count.value,
        label: eventName,
        frontColor: count.color,
      }));
    };

    const chartData = useMemo(
      () => buildEventFrequencyChartData(events, presentedMonth),
      [events, presentedMonth]
    );

  return (
    <>
      <Animated.View style={[calendarViewStyles.calendarCard, { height: calendarHeight }]}
        layout={LinearTransition}>
        <Calendar
          style={{ flex: 1 }}
          enableSwipeMonths
          current={currentDate}
          firstDay={1}
          onMonthChange={(month) => {
            const nextMonthStr = `${month.year}-${String(month.month).padStart(2, '0')}-01`;
            setSelectedDate(nextMonthStr);
          }}
          dayComponent={({ date, state }) => {
            if (!date) {
              return <View style={calendarViewStyles.emptyDay} />;
            }

            const dateKey = date.dateString;
            const isCurrentDate = dateKey === currentDate;
            const isDisabled = state === 'disabled';
            const dayMeta = dayMetaByDate[dateKey];
            const label = dayMeta?.label ?? '—';
            const cellColor = dayMeta?.color ?? Colors.white;
            const safeCellColor = normalizeHexColor?.(cellColor) ?? Colors.white;

            return (
              <TouchableOpacity
                onPress={() => openInfoModal(label, dateKey)}
                onLongPress={() => openAddEventModal(label, dateKey)}
                style={[
                  calendarViewStyles.dayContainer,
                  { backgroundColor: safeCellColor },
                  isCurrentDate && calendarViewStyles.currentDayContainer,
                ]}
              >
                <Text
                  style={[
                    calendarViewStyles.dayNumber,
                    isDisabled && calendarViewStyles.dayDisabled,
                    isCurrentDate && calendarViewStyles.currentDayText,
                  ]}
                >
                  {date.day}
                </Text>
                <Text
                  style={[
                    calendarViewStyles.dayLabel,
                    isDisabled && calendarViewStyles.dayDisabled,
                    isCurrentDate && calendarViewStyles.currentDayText,
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </Animated.View>

      <Animated.View
        style={calendarViewStyles.chartCard}
        layout={LinearTransition}
        onLayout={({ nativeEvent }) => setChartWidth(nativeEvent.layout.width)}
      >
        {chartData.length === 0 ? (
          <View style={calendarViewStyles.emptyChartContainer}>
            <Text style={calendarViewStyles.emptyChartText}>No events for this month</Text>
          </View>
        ) : chartWidth > 0 ? (
          <EventBarChart
            data={chartData}
            width={chartWidth}
            height={chartHeight}
            parentWidth={chartWidth}
          />
        ) : null}
      </Animated.View>
    </>
  );
}
