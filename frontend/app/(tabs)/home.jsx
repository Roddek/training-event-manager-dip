import React, { useMemo, useState, useRef } from 'react';
import { Dimensions, Text, TouchableOpacity, View, TextInput } from 'react-native';
import Animated, { LinearTransition, SlideInRight, SlideInLeft, SlideOutLeft, SlideOutRight } from 'react-native-reanimated';
import { Calendar } from 'react-native-calendars';
import { BarChart } from 'react-native-chart-kit';
import ColorPicker, { HueSlider, OpacitySlider, Panel1, PreviewText } from 'reanimated-color-picker';
import DropdownSelect from '@/components/dropdown-select';
import { useModal } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { colorPickerStyle } from '@/components/colorPickerStyle';
import { Colors } from '@/constants/theme';
import styles, { DEFAULT_DAY_COLOR } from '@/constants/styles';
import { HEX_COLOR_REGEX } from '@/constants/constants';

const toDateKey = (date) => date.toISOString().split('T')[0];

const normalizeHexColor = (value, fallback) => {
  if (typeof value !== 'string') {
    return DEFAULT_DAY_COLOR;
  }

  const trimmed = value.trim();
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed : DEFAULT_DAY_COLOR;
};

const getDayContainerStyle = (color, isCurrentDate) => [
  styles.calendar.dayContainer,
  { backgroundColor: normalizeHexColor(color) },
  isCurrentDate && styles.calendar.currentDayContainer,
];

const buildDayMetaFromEvents = (events) => {
  if (!Array.isArray(events)) {
    return {};
  }

  return events.reduce((acc, event) => {
    if (!event || !event.date) {
      return acc;
    }

    const dateKey = event.date;
    const label = event.name ?? '';
    const color = event.tag?.color ?? DEFAULT_DAY_COLOR;

    acc[dateKey] = { label, color };
    return acc;
  }, {});
};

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

export default function HomeScreen() {
  const [events, eventsApiCall] = useApi(AXIOS_METHODS.GET, '/event');
  const [tags] = useApi(AXIOS_METHODS.GET, '/tag');
  const [selectedEventLabel, setSelectedEventLabel] = useState(null);
  const [selectedTagName, setSelectedTagName] = useState('');
  const [tagColor, setTagColor] = useState(DEFAULT_DAY_COLOR);
  const [selectedDate, setSelectedDate] = useState(null);
  const [newEventName, setNewEventName] = useState('');
  const { openModal: openTagModal, ModalComponent: TagModalComponent } = useModal();
  const { openModal: openEventModal, ModalComponent: AddEventModalComponent } = useModal();
  const [resultColor, setResultColor] = useState(DEFAULT_DAY_COLOR);
  const currentDate = toDateKey(new Date());
  const presentedMonth = selectedDate?.slice(0, 7) ?? currentDate.slice(0, 7);
  const chartWidth = Dimensions.get('window').width - 8;
  const [chartHeight, setChartHeight] = useState(180);
  const [slideDirection, setSlideDirection] = useState('next');
  const currentMonthRef = useRef(presentedMonth);
  const slideDirectionRef = useRef('next');

  const onColorPick = (color) => {
    const nextColor = normalizeHexColor(color.hex, DEFAULT_DAY_COLOR);
    setResultColor(nextColor);
    setTagColor(nextColor);
  };

  const onColorInputChange = (value) => {
    setResultColor(value);
    setTagColor(value);
  };

  const eventNames = useMemo(() => {
    if (!Array.isArray(events)) {
      return [];
    }

    return events.map((event) => event?.name).filter(Boolean);
  }, [events]);
  const tagNames = useMemo(() => {
    if (!Array.isArray(tags)) {
      return [];
    }

    return tags.map((tag) => tag?.name).filter(Boolean);
  }, [tags]);
  const dayMetaByDate = useMemo(() => buildDayMetaFromEvents(events), [events]);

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

  const chartDayLabels = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(dayMetaByDate).map(([dateKey, meta]) => [dateKey, meta.label])
      ),
    [dayMetaByDate]
  );

  const chartData = useMemo(
    () => buildEventFrequencyChartData(chartDayLabels, uniqueEventNamesForChart, presentedMonth),
    [chartDayLabels, uniqueEventNamesForChart, presentedMonth]
  );

  const setSelected = (eventLabel, dateKey) => {
    setSelectedEventLabel(eventLabel);
    setSelectedDate(dateKey);
  };

  const openInfoModal = (eventLabel, dateKey) => {
    setSelected(eventLabel, dateKey);
    openTagModal();
  };

  const openAddEventModal = (eventLabel, dateKey) => {
    setSelected(eventLabel, dateKey);
    openEventModal();
  };

  const saveEvent = () => {
    doApiCall(AXIOS_METHODS.POST,
      '/event',
      () => {
        eventsApiCall();
      },
      (errorMessage) => {
        console.log(errorMessage);
      },
      {
        name: newEventName,
        date: selectedDate,
        tag: {
          name: selectedTagName,
          color: tagColor,
        },
      }
    );
  }; 

  const onChartCardLayout = (event) => {
    const { height } = event.nativeEvent.layout;
    setChartHeight(height);
  };

  return (
    <View style={styles.home.container}>
      <TagModalComponent title={selectedEventLabel} closeLabel="Close">
        <Text>
          {selectedDate}
          {'\n'}
          {selectedTagName}
          </Text>
      </TagModalComponent>
      <AddEventModalComponent title="Add Event" closeLabel="Save" onClose={saveEvent}>
        <View style={styles.form.field}>
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={setNewEventName}
                value={newEventName}
                placeholder="Event Name"
              />
            </View>
            <DropdownSelect initialItems={tagNames} placeholder="Select tag" onSelect={setSelectedTagName} />
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={onColorInputChange}
                value={resultColor}
                placeholder="Color"
              />
            </View>
            <View style={colorPickerStyle.pickerContainer}>
              <ColorPicker
                value={resultColor}
                sliderThickness={10}
                thumbSize={24}
                thumbShape="circle"
                onCompleteJS={onColorPick}
                style={colorPickerStyle.picker}
                boundedThumb
              >
                <Panel1 style={colorPickerStyle.panelStyle} />
                <HueSlider style={colorPickerStyle.sliderStyle} />
                <OpacitySlider style={colorPickerStyle.sliderStyle} />

                <PreviewText style={colorPickerStyle.previewTxt} />
              </ColorPicker>
            </View>
          </View>
      </AddEventModalComponent>
      <Animated.View style={styles.calendar.container} layout={LinearTransition}>
        <Calendar
          enableSwipeMonths={true}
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
            const cellColor = dayMeta?.color ?? DEFAULT_DAY_COLOR;

            const renderDayContent = () => (
              <TouchableOpacity
                onPress={() => openInfoModal(label, dateKey)}
                onLongPress={() => openAddEventModal(label, dateKey)}
                style={getDayContainerStyle(cellColor, isCurrentDate)}>
                <Text style={[styles.calendar.dayNumber, isDisabled && styles.calendar.dayDisabled, isCurrentDate && styles.calendar.currentDayText]}>
                  {date.day}
                </Text>
                <Text
                  style={[styles.calendar.dayLabel, isDisabled && styles.calendar.dayDisabled, isCurrentDate && styles.calendar.currentDayText]}>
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

      <Animated.View style={styles.home.chartCard} onLayout={onChartCardLayout} layout={LinearTransition}>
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
    </View>
  );
}

