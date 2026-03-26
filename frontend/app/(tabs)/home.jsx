import React, { useMemo, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, TouchableOpacity, View, TextInput } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { BarChart } from 'react-native-chart-kit';

import { useModal } from '@/hooks/useModal';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  calendar: {
    paddingTop: 24,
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
    backgroundColor: '#ffdc91',
  },
  daySelected: {
    backgroundColor: '#2563eb',
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0051ff',
    lineHeight: 16,
  },
  dayLabel: {
    fontSize: 10,
    color: '#0055ff',
    lineHeight: 11,
  },
  dayDisabled: {
    color: '#e1cbcb',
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
    color: '#64748b',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  chart: {
    borderRadius: 14,
  },
    button: {
    marginTop: 12,
    height: 44,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },  
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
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
const MOCK_EVENTS = ['Lower1', 'Upper1', 'Upper2', 'Wrestle', 'Static', 'Cardio'];

const buildLabelsForCurrentMonth = () => {
  const labels = {};
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const key = toDateKey(date);
    labels[key] = MOCK_EVENTS[(day - 1) % MOCK_EVENTS.length];
  }

  return labels;
};

const buildEventFrequencyChartData = (dayLabels) => {
  const counts = MOCK_EVENTS.reduce((acc, eventName) => {
    acc[eventName] = 0;
    return acc;
  }, {});

  Object.values(dayLabels).forEach((eventName) => {
    if (counts[eventName] !== undefined) {
      counts[eventName] += 1;
    }
  });

  return {
    labels: MOCK_EVENTS,
    datasets: [
      {
        data: MOCK_EVENTS.map((eventName) => counts[eventName]),
      },
    ],
    legend: ['Sessions'],
  };
};

export default function HomeScreen() {
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));
  const [tagName, setTagName] = useState('');
  const { openModal, ModalComponent } = useModal();
  const dayLabels = useMemo(() => buildLabelsForCurrentMonth(), []);
  const chartData = useMemo(() => buildEventFrequencyChartData(dayLabels), [dayLabels]);

  const chartWidth = Dimensions.get('window').width - 32;

  const openAddTagModal = () => {
    openModal();
  };

  return (
    <View style={styles.container}>
      <ModalComponent title="Tags" closeLabel="Save">
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            onChangeText={(newValue) => setTagName(newValue)}
            value={tagName}
            placeholder="Tag name"
          />
        </View>
      </ModalComponent>
      <Pressable onPress={openAddTagModal} style={styles.button} >
        <Text style={styles.buttonText}>Add Tag</Text>
      </Pressable>
      <Calendar
        current={selectedDate}
        // onDayPress={({ dateString }) => setSelectedDate(dateString)}
        dayComponent={({ date, state }) => {
          if (!date) {
            return <View style={styles.emptyDay} />;
          }

          const dateKey = date.dateString;
          const isSelected = dateKey === selectedDate;
          const isDisabled = state === 'disabled';
          const label = dayLabels[dateKey] ?? '—';

          return (
            <TouchableOpacity
              onPress={() => setSelectedDate(dateKey)}
              // activeOpacity={0.85}
              style={[styles.dayContainer, isSelected && styles.daySelected]}>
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
            backgroundGradientFrom: '#1e3a8a',
            backgroundGradientTo: '#2563eb',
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

