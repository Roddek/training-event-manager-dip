import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { Calendar } from 'react-native-calendars';
import { BarChart } from 'react-native-gifted-charts';
import { Colors } from '@/constants/theme';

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

    const buildEventFrequencyChartData = (dayLabels, events, presentedMonthInCalendar) => {  
      if (!Array.isArray(events) || events.length === 0) {
        return [];
    }

    const monthFilteredLabels = Object.entries(dayLabels ?? {}).filter(([dateKey]) => {
        return dateKey.slice(0, 7) === presentedMonthInCalendar;
    });

    const counts = events.reduce((acc, eventName) => {
        acc[eventName] = 0;
        return acc;
    }, {});

    monthFilteredLabels.forEach(([, eventName]) => {
        if (counts[eventName] !== undefined) {
        counts[eventName] += 1;
        }
    });

    return events.map((eventName) => ({
      value: counts[eventName],
      label: eventName,
      frontColor: Colors.currentDay,
    }));
    };

    const chartDayLabels = useMemo(
        () =>
        Object.fromEntries(
            Object.entries(dayMetaByDate).map(([dateKey, meta]) => [dateKey, meta.label])
        ),
        [dayMetaByDate]
    );

    // get unique event names for chart labels for the presented month in calendar
    const uniqueEventNamesForChart = useMemo(
        () => {
          console.log('dayMetaByDate: ', dayMetaByDate)
        const monthFilteredLabels = Object.entries(dayMetaByDate).filter(([dateKey]) => {
            return dateKey.slice(0, 7) === presentedMonth;
        });
        console.log('monthFilteredLabels: ', monthFilteredLabels)
        const uniqueNames = new Set();
        monthFilteredLabels.forEach(([, dayMeta]) => {
            const eventName = dayMeta?.label;
            if (eventName) {
            uniqueNames.add(eventName);
            }
        });

        return Array.from(uniqueNames);
        },
        [dayMetaByDate, presentedMonth]
    );

    const chartData = useMemo(
        () => buildEventFrequencyChartData(chartDayLabels, uniqueEventNamesForChart, presentedMonth),
        [chartDayLabels, uniqueEventNamesForChart, presentedMonth]
    );

    const yAxisMax = useMemo(() => {
        if (!chartData?.length) {
            return 0;
        }
        return Math.max(...chartData.map(({ value }) => value));
    }, [chartData]);

    const plotWidth = Math.max(chartWidth - 35, 0);
    const sectionWidth = chartData.length > 0 ? plotWidth / chartData.length : 0;
    const barWidth = sectionWidth * 0.6;
    const spacing = sectionWidth * 0.4;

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
        {uniqueEventNamesForChart.length === 0 ? (
          <View style={calendarViewStyles.emptyChartContainer}>
            <Text style={calendarViewStyles.emptyChartText}>No events for this month</Text>
          </View>
        ) : chartWidth > 0 ? (
          <BarChart
            data={chartData}
            width={chartWidth}
            height={chartHeight}
            parentWidth={chartWidth}
            noOfSections={Math.max(yAxisMax, 1)}
            maxValue={Math.max(yAxisMax, 1)}
            yAxisLabelWidth={35}
            barWidth={barWidth}
            spacing={spacing}
            initialSpacing={5}
            endSpacing={spacing}
            frontColor={Colors.currentDay}
            barBorderRadius={4}
            xAxisColor={Colors.subtitle}
            yAxisColor={Colors.subtitle}
            rulesColor="rgba(191, 219, 254, 0.5)"
            yAxisTextStyle={{ color: Colors.subtitle, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: Colors.subtitle, fontSize: 10 }}
            xAxisLabelsHeight={20}
            showValuesAsTopLabel={false}
            isAnimated
          />
        ) : null}
      </Animated.View>
    </>
  );
}
