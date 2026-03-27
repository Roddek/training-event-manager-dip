import React, { useMemo, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View, TextInput } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { BarChart } from 'react-native-chart-kit';
import ColorPicker, { HueSlider, OpacitySlider, Panel1, PreviewText } from 'reanimated-color-picker';
import DropdownSelect from '@/components/dropdown-select';
import { useModal } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { colorPickerStyle } from '@/components/colorPickerStyle';

const DEFAULT_DAY_COLOR = '#ffffff';
const HEX_COLOR_REGEX = /^#([0-9A-F]{3}|[0-9A-F]{6})$/i;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  calendar: {
    paddingTop: 8,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    marginBottom: 16,
  },
  emptyDay: {
    width: 42,
    height: 52,
    marginVertical: 4,
  },
  dayContainer: {
    width: 42,
    height: 52,
    marginVertical: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
    gap: 2,
    backgroundColor: DEFAULT_DAY_COLOR,
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000000',
    lineHeight: 16,
  },
  dayLabel: {
    fontSize: 8,
    color: '#000000',
    lineHeight: 11,
  },
  dayDisabled: {
    color: '#9a9a9a',
  },
  daySelectedText: {
    color: '#ffffff',
  },
  chartCard: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    elevation: 4,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
    paddingHorizontal: 4,
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#68717f',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  chart: {
    borderRadius: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  field: {
    marginBottom: 14,
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
});

const toDateKey = (date) => date.toISOString().split('T')[0];

const normalizeHexColor = (value, fallback = DEFAULT_DAY_COLOR) => {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmed = value.trim();
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed : fallback;
};

const getDayContainerStyle = (color) => [
  styles.dayContainer,
  { backgroundColor: normalizeHexColor(color) },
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

const buildEventFrequencyChartData = (dayLabels, events) => {
  if (!events) {
    return {
      labels: [],
      datasets: [{ data: [] }],
      legend: ['Sessions'],
    };
  }
  const counts = events.reduce((acc, eventName) => {
    acc[eventName] = 0;
    return acc;
  }, {});

  Object.values(dayLabels).forEach((eventName) => {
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
  const [events, eventsLoading, eventsError, eventsApiCall] = useApi(AXIOS_METHODS.GET, '/event');
  const [tags] = useApi(AXIOS_METHODS.GET, '/tag');
  const [selectedEventLabel, setSelectedEventLabel] = useState(null);
  const [selectedTagName, setSelectedTagName] = useState('');
  const [tagColor, setTagColor] = useState(DEFAULT_DAY_COLOR);
  const [selectedDate, setSelectedDate] = useState(null);
  const [newEventName, setNewEventName] = useState('');
  const { openModal: openTagModal, ModalComponent: TagModalComponent } = useModal();
  const { openModal: openEventModal, ModalComponent: AddEventModalComponent } = useModal();
  const [resultColor, setResultColor] = useState(DEFAULT_DAY_COLOR);

  const onColorPick = (color) => {
    const nextColor = normalizeHexColor(color.hex);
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

  const uniqueEventNamesForChart = useMemo(
    () => [...new Set(eventNames)],
    [eventNames]
  );

  const chartDayLabels = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(dayMetaByDate).map(([dateKey, meta]) => [dateKey, meta.label])
      ),
    [dayMetaByDate]
  );

  const chartData = useMemo(
    () => buildEventFrequencyChartData(chartDayLabels, uniqueEventNamesForChart),
    [chartDayLabels, uniqueEventNamesForChart]
  );

  const chartWidth = Dimensions.get('window').width - 32;
  const currentDate = toDateKey(new Date());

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

  return (
    <View style={styles.container}>
      <TagModalComponent title={selectedEventLabel} closeLabel="Close">
        <Text>
          {selectedDate}
          {'\n'}
          {selectedTagName}
          </Text>
      </TagModalComponent>
      <AddEventModalComponent title="Add Event" closeLabel="Save" onClose={saveEvent}>
        <View style={styles.field}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={setNewEventName}
                value={newEventName}
                placeholder="Event Name"
              />
            </View>
            <DropdownSelect initialItems={tagNames} placeholder="Select tag" onSelect={setSelectedTagName} />
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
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
      <Calendar
        current={currentDate}
        dayComponent={({ date, state }) => {
          if (!date) {
            return <View style={styles.emptyDay} />;
          }

          const dateKey = date.dateString;
          const isSelected = dateKey === currentDate;
          const isDisabled = state === 'disabled';
          const dayMeta = dayMetaByDate[dateKey];
          const label = dayMeta?.label ?? '—';
          const cellColor = dayMeta?.color ?? DEFAULT_DAY_COLOR;

          return (
            <TouchableOpacity
              onPress={() => openInfoModal(label, dateKey)}
              onLongPress={() => openAddEventModal(label, dateKey)}
              // activeOpacity={0.85}
              style={getDayContainerStyle(cellColor)}>
              <Text style={[styles.dayNumber, isDisabled && styles.dayDisabled, isSelected && styles.daySelectedText]}>
                {date.day}
              </Text>
              <Text
                // numberOfLines={1}
                style={[styles.dayLabel, isDisabled && styles.dayDisabled, isSelected && styles.daySelectedText]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        }}
        style={styles.calendar}
      />

      <View style={styles.chartCard}>
        <BarChart
          data={chartData}
          width={chartWidth}
          height={250}
          fromZero
          yAxisSuffix=""
          showValuesOnTopOfBars
          withInnerLines
          withHorizontalLabels
          verticalLabelRotation={40}
          chartConfig={{
            decimalPlaces: 0,
            backgroundGradientFrom: '#6783d1',
            backgroundGradientTo: '#1d57d3',
            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(226, 232, 240, ${opacity})`,
            propsForBackgroundLines: {
              stroke: 'rgba(191, 219, 254, 0.25)',
              strokeDasharray: '',
            },
            propsForLabels: {
              fontSize: 11,
            },
            barPercentage: 0.65,
          }}
          style={styles.chart}
        />
      </View>
    </View>
  );
}

