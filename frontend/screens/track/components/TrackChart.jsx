import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LineChart, PieChart } from 'react-native-gifted-charts';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { Colors, Fonts } from '@/shared/constants/theme';
import { EventBarChart } from '@/shared/components/charts/EventBarChart';
import { CHARTS, CHART_OPTIONS, FAT_DATA } from '../constants/trackConstants';
import { normalizeChartColor } from '../utils/trackUtils';
import { styles } from '../style/styles.js';

export function TrackChart({ chart, trackedEvents, muscleData, muscleError, muscleMonths, onMuscleMonthsChange }) {
    const [chartWidth, setChartWidth] = useState(0);
    const latestMonth = trackedEvents.length > 0 ? trackedEvents[0].month : null;
    const eventCounts = useMemo(() => {
        if (!latestMonth) {
            return [];
        }

        const counts = trackedEvents
            .filter((event) => event.month === latestMonth)
            .reduce((result, event) => {
                if (!result[event.name]) {
                    result[event.name] = {
                        value: 0,
                        color: normalizeChartColor(event.tagColor),
                    };
                }
                result[event.name].value += 1;
                return result;
            }, {});

        return Object.entries(counts).map(([name, count], index) => ({
            value: count.value,
            label: name,
            text: `${index + 1}`,
            frontColor: count.color,
            color: count.color,
            sliceNumber: index + 1,
            textBackgroundColor: count.color,
            font: Fonts.sans,
        }));
    }, [trackedEvents, latestMonth]);

    const chartHeight = 250;
    const chartRightPadding = 44;
    const chartContentWidth = Math.max(chartWidth - 32 - chartRightPadding, 0);
    const chartData = chart === CHARTS.MUSCLE ? muscleData : FAT_DATA;
    const isBodyComposition = chart === CHARTS.MUSCLE || chart === CHARTS.FAT;
    const title = CHART_OPTIONS.find((option) => option.key === chart)?.label;
    const monthLabel = latestMonth ? `${latestMonth} (last productive month)` : 'No event data yet';
    const totalEvents = eventCounts.reduce((total, event) => total + event.value, 0);

    const renderPieLegend = () => (
        <View style={styles.legend}>
            {eventCounts.map((event) => {
                const percentage =
                    totalEvents > 0 ? Math.round((event.value / totalEvents) * 100) : 0;
                return (
                    <View key={event.label} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: event.color }]} />
                        <Text style={styles.legendText}>
                            {event.sliceNumber}. {event.label}: {event.value} ({percentage}%)
                        </Text>
                    </View>
                );
            })}
        </View>
    );

    return (
        <Animated.View
            layout={LinearTransition}
            onLayout={({ nativeEvent }) => setChartWidth(nativeEvent.layout.width)}
            style={styles.chartCard}
        >
            <Text style={styles.chartTitle}>{title}</Text>
            <Text style={styles.chartSubtitle}>
                {chart === CHARTS.MUSCLE
                    ? 'Gompertz model: lean body mass prediction'
                    : chart === CHARTS.FAT
                      ? 'Mock Hall model: rhoF * dF/dt = p * (EI - EE)'
                      : monthLabel}
            </Text>
            {isBodyComposition ? (
                chart === CHARTS.MUSCLE && (!chartData || chartData.length === 0) ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>
                            {muscleError || 'Loading muscle-growth prediction...'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {chart === CHARTS.MUSCLE && (
                            <View style={styles.rangeSelector}>
                                <Text style={styles.rangeLabel}>Time range:</Text>
                                {[
                                    { months: 6, label: '6 months' },
                                    { months: 12, label: '1 year' },
                                    { months: 24, label: '2 years' },
                                    { months: 36, label: '3 years' },
                                    { months: 48, label: '4 years' },
                                ].map(({ months, label }) => (
                                    <Pressable
                                        key={months}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: muscleMonths === months }}
                                        onPress={() => onMuscleMonthsChange(months)}
                                        style={[
                                            styles.rangeButton,
                                            muscleMonths === months && styles.rangeButtonActive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.rangeButtonText,
                                                muscleMonths === months &&
                                                    styles.rangeButtonTextActive,
                                            ]}
                                        >
                                            {label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}
                        <LineChart
                            data={chartData}
                            width={chartContentWidth}
                            height={chartHeight}
                            adjustToWidth
                            scrollable
                            curved
                            areaChart
                            startFillColor={chart === CHARTS.MUSCLE ? '#93c5fd' : '#fca5a5'}
                            endFillColor={Colors.card}
                            startOpacity={0.45}
                            endOpacity={0.05}
                            color={chart === CHARTS.MUSCLE ? Colors.currentDay : '#dc2626'}
                            dataPointsColor={chart === CHARTS.MUSCLE ? Colors.currentDay : '#dc2626'}
                            yAxisColor={Colors.subtitle}
                            xAxisColor={Colors.subtitle}
                            rulesColor="rgba(148, 163, 184, 0.25)"
                            yAxisTextStyle={{ color: Colors.subtitle }}
                            xAxisLabelTextStyle={{ color: Colors.subtitle, fontSize: 11 }}
                            noOfSections={4}
                        />
                        {chart === CHARTS.MUSCLE && (
                            <Text style={styles.endpointValues}>
                                Y start: {chartData[0].value} kg | Y last:{' '}
                                {chartData[chartData.length - 1].value} kg
                            </Text>
                        )}
                    </>
                )
            ) : eventCounts.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>
                        Add an event to see your productivity here.
                    </Text>
                </View>
            ) : chart === CHARTS.BAR ? (
                <EventBarChart data={eventCounts} width={chartContentWidth} height={chartHeight} />
            ) : (
                <>
                    <View style={styles.pieChartContainer}>
                        <PieChart
                            data={eventCounts}
                            donut
                            showText
                            textSize={12}
                            fontWeight="500"
                            radius={Math.min(chartContentWidth * 0.28, 105)}
                            innerRadius={Math.min(chartContentWidth * 0.18, 62)}
                            innerCircleColor={Colors.pieChartInnerBackground}
                            strokeColor={Colors.pieChartStroke}
                            strokeWidth={2}
                            centerLabelComponent={() => (
                                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={styles.pieCenterValue}>{totalEvents}</Text>
                                    <Text style={styles.pieCenterLabel}>events</Text>
                                </View>
                            )}
                        />
                    </View>
                    {renderPieLegend()}
                </>
            )}
        </Animated.View>
    );
}