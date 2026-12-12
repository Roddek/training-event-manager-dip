import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Rect } from 'react-native-svg';
import { TrackChart } from '@/screens/track/components/TrackChart';
import { CHARTS } from '@/screens/track/constants/trackConstants';

jest.mock('react-native-gifted-charts', () => {
    const React = require('react');
    const { Text, View } = require('react-native');

    const Chart = ({ data = [], testID, ...props }) => (
        <View testID={testID}>
            <Text testID={`${testID}-data`}>
                {data.map((item) => `${item.label ?? ''}:${item.value ?? ''}`).join('|')}
            </Text>
            <Text testID={`${testID}-props`}>{JSON.stringify({ data, ...props })}</Text>
        </View>
    );

    return {
        BarChart: (props) => <Chart {...props} testID="bar-chart" />,
        LineChart: (props) => <Chart {...props} testID="line-chart" />,
        PieChart: (props) => <Chart {...props} testID="pie-chart" />,
    };
});

const baseProps = {
    trackedEvents: [],
    muscleData: [],
    muscleError: null,
    initialLBM: 55,
    initialFatMass: 18,
    startDate: '2025-01-01T00:00:00.000Z',
    trackedLBMs: [],
    trackedFatMasses: [],
    currentBodyWeightInput: '',
    onCurrentBodyWeightInputChange: jest.fn(),
    onSaveCurrentBodyWeight: jest.fn(),
    onRevertCurrentBodyWeight: jest.fn(),
    onSaveCurrentFatMass: jest.fn(),
    onRevertCurrentFatMass: jest.fn(),
    muscleMonths: 12,
    onMuscleMonthsChange: jest.fn(),
    onLineChartTouchStart: jest.fn(),
    onLineChartTouchEnd: jest.fn(),
    fatData: [],
    fatError: null,
    isOnDashboard: false,
    onToggleDashboard: jest.fn(),
    measurementTrack: { trackedDatas: [] },
    measurementModalVisible: false,
    selectedMeasurementTypes: [],
    onOpenMeasurementModal: jest.fn(),
    onCloseMeasurementModal: jest.fn(),
    onAddMeasurementType: jest.fn(),
    onReorderMeasurementTypes: jest.fn(),
    onSaveMeasurement: jest.fn(),
    onUpdateColor: jest.fn(),
};

function renderChart(chart, props = {}) {
    return render(<TrackChart {...baseProps} {...props} chart={chart} />);
}

describe('Track screen chart integrations', () => {
    it('renders the completed-events bar chart for the latest productive month', () => {
        renderChart(CHARTS.BAR, {
            trackedEvents: [
                { name: 'Run', month: '2025-02', tagColor: '#111111', date: '2025-02-20' },
                { name: 'Run', month: '2025-02', tagColor: '#111111', date: '2025-02-10' },
                { name: 'Lift', month: '2025-02', tagColor: '#222222', date: '2025-02-11' },
                { name: 'Old', month: '2025-01', tagColor: '#333333', date: '2025-01-10' },
            ],
        });

        expect(screen.getByText('Completed events')).toBeOnTheScreen();
        expect(screen.getByTestId('bar-chart-data').props.children).toContain('Run:2');
        expect(screen.getByTestId('bar-chart-data').props.children).toContain('Lift:1');
        expect(screen.getByTestId('bar-chart-data').props.children).not.toContain('Old');
    });

    it('renders event-distribution percentages and handles an empty dataset', () => {
        const { rerender } = renderChart(CHARTS.PIE, {
            trackedEvents: [
                { name: 'Run', month: '2025-02', tagColor: '#111111', date: '2025-02-20' },
                { name: 'Lift', month: '2025-02', tagColor: '#222222', date: '2025-02-11' },
                { name: 'Lift', month: '2025-02', tagColor: '#222222', date: '2025-02-12' },
            ],
        });

        expect(screen.getByTestId('pie-chart-data').props.children).toContain('Lift:2');
        expect(screen.getByText('1. Run: 1 (33%)')).toBeOnTheScreen();
        expect(screen.getByText('2. Lift: 2 (67%)')).toBeOnTheScreen();

        rerender(<TrackChart {...baseProps} chart={CHARTS.PIE} />);
        expect(screen.getByText('Add an event to see your productivity here.')).toBeOnTheScreen();
    });

    it('transforms muscle predictions and changes the selected time range', () => {
        renderChart(CHARTS.MUSCLE, {
            muscleData: [
                { value: 55, label: 'Jan' },
                { value: 56.5, label: 'Feb' },
            ],
            trackedLBMs: [{ id: 'lbm-1', lbm: 55.8, date: '2025-02-01T00:00:00.000Z' }],
        });

        expect(screen.getByText('Muscle gain')).toBeOnTheScreen();
        expect(screen.getByTestId('line-chart-data').props.children).toContain('Feb:56.5');
        fireEvent.press(screen.getByRole('button', { name: '2 years' }));
        expect(baseProps.onMuscleMonthsChange).toHaveBeenCalledWith(24);
        fireEvent.press(screen.getByRole('button', { name: 'Show measurement from 2025-02-01T00:00:00.000Z' }));
        expect(screen.getByText('55.8 kg')).toBeOnTheScreen();
    });

    it('transforms fat-mass predictions, dates, and measured points', () => {
        renderChart(CHARTS.FAT, {
            fatData: [
                { fatMassKg: 18, day: 0 },
                { fatMassKg: 17.25, day: 7 },
                { fatMassKg: 16.5, day: 14 },
            ],
            trackedFatMasses: [{ id: 'fat-1', fatMassKg: 17.8, date: '2025-01-08T00:00:00.000Z' }],
        });

        expect(screen.getByText('Fat loss')).toBeOnTheScreen();
        expect(screen.getByTestId('line-chart-data').props.children).toContain(':17.25');
        expect(screen.getByText('Start: 18.0 kg | Last: 16.5 kg')).toBeOnTheScreen();
        fireEvent.press(screen.getByRole('button', { name: 'Show measurement from 2025-01-08T00:00:00.000Z' }));
        expect(screen.getByText('17.8 kg')).toBeOnTheScreen();
    });

    it('keeps fat-loss labels biweekly and positions the first label inside the chart', () => {
        renderChart(CHARTS.FAT, {
            fatData: Array.from({ length: 8 }, (_, index) => ({
                fatMassKg: 18 - index * 0.2,
                day: index * 7,
            })),
        });

        const chartProps = JSON.parse(screen.getByTestId('line-chart-props').props.children);
        expect(chartProps.initialSpacing).toBe(0);
        expect(chartProps.pointerConfig.pointerLabelWidth).toBe(104);
        expect(chartProps.pointerConfig.pointerLabelHeight).toBe(50);
        expect(chartProps.pointerConfig.autoAdjustPointerLabelPosition).toBe(true);
        expect(chartProps.data[0].labelTextStyle.transform).toEqual([{ translateX: 8 }]);
        expect(chartProps.data.filter((point) => point.label).map((point) => point.label)).toEqual([
            '01. 01.',
            '01. 15.',
            '01. 29.',
            '02. 12.',
        ]);
    });

    it('renders measurement bars, empty state, and measurement selection', () => {
        const track = {
            trackDataSeries: [{ id: 'series-1', type: 'weight', color: '#123456' }],
            trackedDatas: [
                { id: 'measurement-1', type: 'weight', value: 80, date: '2025-01-02T00:00:00.000Z' },
                { id: 'measurement-2', type: 'weight', value: 79.5, date: '2025-01-03T00:00:00.000Z' },
            ],
        };
        const { rerender } = renderChart(CHARTS.MEASUREMENT, { measurementTrack: track });

        expect(screen.getByText('Measurements')).toBeOnTheScreen();
        expect(screen.getByText('Weight')).toBeOnTheScreen();
        const bars = screen.UNSAFE_getAllByType(Rect);
        expect(bars).toHaveLength(2);
        expect(bars[0].props.fill).toBe('#123456');
        expect(bars[0].props.height).toBeGreaterThan(0);
        fireEvent.press(bars[0]);
        expect(screen.getByText('2025. 01. 02. - 80kg')).toBeOnTheScreen();
        expect(baseProps.onSaveMeasurement).not.toHaveBeenCalled();
        rerender(<TrackChart {...baseProps} chart={CHARTS.MEASUREMENT} measurementTrack={{ trackedDatas: [] }} />);
        expect(screen.getByText('No saved measurements yet.')).toBeOnTheScreen();
    });

    it('starts the measurement y-axis at a rounded value below the data range', () => {
        renderChart(CHARTS.MEASUREMENT, {
            measurementTrack: {
                trackedDatas: [
                    { id: 'measurement-1', type: 'weight', value: 45, date: '2025-01-02T00:00:00.000Z' },
                    { id: 'measurement-2', type: 'weight', value: 70, date: '2025-01-03T00:00:00.000Z' },
                ],
            },
        });

        const bars = screen.UNSAFE_getAllByType(Rect);
        expect(bars[0].props.height).toBeCloseTo((5 / 30) * 175);
        expect(bars[1].props.height).toBeCloseTo(175);
    });
});
