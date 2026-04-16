import React, { useState, useMemo } from 'react';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import Animated, { LinearTransition, SlideInRight, SlideInLeft, SlideOutLeft, SlideOutRight } from 'react-native-reanimated';
import { Calendar } from 'react-native-calendars';
import { BarChart } from 'react-native-chart-kit';
import { Colors } from '@/constants/theme';
import styles from '@/constants/styles';

export function CalendarView({
  currentDate,
  presentedMonth,
  dayMetaByDate,
  openInfoModal,
  openAddEventModal,
  setSelectedDate,
  getDayContainerStyle,
}) {
    const [slideDirection, setSlideDirection] = useState('next');
    const chartWidth = Dimensions.get('window').width - 8;
    const chartHeight = Dimensions.get('window').height * 0.2;

    const buildEventFrequencyChartData = (dayLabels, events, presentedMonthInCalendar) => {  
    if (!events) {
        return {
        labels: [],
        datasets: [{ data: [] }],
        legend: ['Sessions'],
        };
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

    return {
        labels: events,
        datasets: [
        {
            data: events.map((eventName) => counts[eventName]),
        },
        ],
        legend: ['Sessions'],
    };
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
        const monthFilteredLabels = Object.entries(dayMetaByDate).filter(([dateKey]) => {
            return dateKey.slice(0, 7) === presentedMonth;
        });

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
        if (!chartData?.datasets?.[0]?.data?.length) {
            return 0;
        }
        return Math.max(...chartData.datasets[0].data);
    }, [chartData]);

  return (
    <>
      <Animated.View style={styles.calendar.container} layout={LinearTransition}>
        <Calendar
          enableSwipeMonths
          current={currentDate}
          firstDay={1}
          onMonthChange={(month) => {
            const nextMonthStr = `${month.year}-${String(month.month).padStart(2, '0')}-01`;

            if (nextMonthStr > presentedMonth) {
              setSlideDirection('next');
            } else {
              setSlideDirection('prev');
            }

            setSelectedDate(nextMonthStr);
          }}
          dayComponent={({ date, state }) => {
            if (!date) {
              return <View style={styles.calendar.emptyDay} />;
            }

            const dateKey = date.dateString;
            const isCurrentDate = dateKey === currentDate;
            const isDisabled = state === 'disabled';
            const dayMeta = dayMetaByDate[dateKey];
            const label = dayMeta?.label ?? '—';
            const cellColor = dayMeta?.color ?? Colors.white;

            const renderDayContent = () => (
              <TouchableOpacity
                onPress={() => openInfoModal(label, dateKey)}
                onLongPress={() => openAddEventModal(label, dateKey)}
                style={getDayContainerStyle(cellColor, isCurrentDate)}
              >
                <Text style={[styles.calendar.dayNumber, isDisabled && styles.calendar.dayDisabled, isCurrentDate && styles.calendar.currentDayText]}>
                  {date.day}
                </Text>
                <Text style={[styles.calendar.dayLabel, isDisabled && styles.calendar.dayDisabled, isCurrentDate && styles.calendar.currentDayText]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );

            if (slideDirection === 'next') {
              return (
                <Animated.View
                  key={`next-${dateKey}`}
                  entering={SlideInRight.duration(300)}
                  exiting={SlideOutLeft.duration(300)}
                >
                  {renderDayContent()}
                </Animated.View>
              );
            }

            return (
              <Animated.View
                key={`prev-${dateKey}`}
                entering={SlideInLeft.duration(300)}
                exiting={SlideOutRight.duration(300)}
              >
                {renderDayContent()}
              </Animated.View>
            );
          }}
        />
      </Animated.View>

      <Animated.View style={styles.home.chartCard} layout={LinearTransition}>
        {uniqueEventNamesForChart.length === 0 ? (
          <View style={styles.emptyChartContainer}>
            <Text style={styles.home.emptyText}>
              No events for this month
            </Text>
          </View>
        ) : (
          <BarChart
            data={chartData}
            width={chartWidth}
            height={chartHeight}
            fromZero
            yAxisSuffix=""
            showValuesOnTopOfBars={false}
            withInnerLines
            withHorizontalLabels
            segments={Math.max(yAxisMax, 1)}
            chartConfig={{
              decimalPlaces: 0,
              backgroundGradientFrom: Colors.white,
              backgroundGradientTo: Colors.white,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              propsForBackgroundLines: {
                stroke: 'rgba(191, 219, 254, 0.25)',
                strokeDasharray: '',
              },
              propsForLabels: {
                fontSize: 8,
              },
              barPercentage: 0.65,
            }}
            style={styles.home.chart}
          />
        )}
      </Animated.View>
    </>
  );
}
