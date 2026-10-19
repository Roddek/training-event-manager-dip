import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-gifted-charts';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { Colors, Fonts } from '@/shared/constants/theme';
import { EventBarChart } from '@/shared/components/charts/EventBarChart';
import { CHARTS, CHART_OPTIONS, FAT_DATA } from '../constants/trackConstants';
import { normalizeChartColor } from '../utils/trackUtils';
import { styles } from '../style/styles.js';

export function TrackChart({
    chart,
    trackedEvents,
    muscleData,
    muscleError,
    muscleMonths,
    onMuscleMonthsChange,
    onLineChartTouchStart,
    onLineChartTouchEnd,
}) {
    const [chartWidth, setChartWidth] = useState(0);
    const [isInfoVisible, setIsInfoVisible] = useState(false);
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
    const chartRightPadding = chart === CHARTS.MUSCLE ? 62 : 44;
    const chartContentWidth = Math.max(chartWidth - 32 - chartRightPadding, 0);
    const chartData = chart === CHARTS.MUSCLE ? muscleData : FAT_DATA;
    const isBodyComposition = chart === CHARTS.MUSCLE || chart === CHARTS.FAT;
    const title = CHART_OPTIONS.find((option) => option.key === chart)?.label;
    const monthLabel = latestMonth ? `${latestMonth} (last productive month)` : 'No event data yet';
    const totalEvents = eventCounts.reduce((total, event) => total + event.value, 0);
    const lineColor = chart === CHARTS.MUSCLE ? Colors.currentDay : '#dc2626';
    const lineValues = chartData?.map((point) => point.value) ?? [];
    const lineMinimum = lineValues.length > 0 ? Math.min(...lineValues) : 0;
    const lineMaximum = lineValues.length > 0 ? Math.max(...lineValues) : 1;
    const lineRange = Math.max(lineMaximum - lineMinimum, 1);
    const axisRange = lineRange * 3;
    const axisOffset = (lineMinimum + lineMaximum) / 2 - axisRange / 2;
    const yAxisLabelTexts = Array.from({ length: 5 }, (_, index) =>
        (axisOffset + (axisRange / 4) * index).toFixed(1),
    );
    const lineData = chartData?.map((point, index) => ({
        ...point,
        originalValue: point.value,
        labelComponent: point.label
            ? () => (
                  <Text
                      style={{
                          color: Colors.subtitle,
                          fontSize: 11,
                          overflow: 'visible',
                          textAlign: 'center',
                          transform:
                              chart === CHARTS.MUSCLE &&
                              muscleMonths > 6 &&
                              index === chartData.length - 1
                                  ? [{ translateX: -10 }]
                                  : undefined,
                          width: 40,
                      }}
                  >
                      {point.label}
                  </Text>
              )
            : undefined,
    }));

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
            <View style={styles.chartTitleRow}>
                <Text style={styles.chartTitle}>{title}</Text>
                {isBodyComposition ? (
                    <>
                        <Pressable
                            accessibilityLabel={`Show information about ${title}`}
                            accessibilityRole="button"
                            accessibilityState={{ expanded: isInfoVisible }}
                            onPress={() => setIsInfoVisible((visible) => !visible)}
                            style={styles.infoButton}
                        >
                            <Ionicons
                                name="information-circle-outline"
                                size={20}
                                color={Colors.subtitle}
                            />
                        </Pressable>
                        {isInfoVisible ? (
                            <View style={styles.infoTooltip}>
                                <Text style={styles.infoTooltipText}>
                                    {chart === CHARTS.MUSCLE
                                        ? 'Gompertz model calculates with only LBM (your body mass minus fat mass).'
                                        : 'Hall model: rhoF * dF/dt = p * (EI - EE) with only mock data.'}
                                </Text>
                            </View>
                        ) : null}
                    </>
                ) : null}
            </View>
            {!isBodyComposition ? <Text style={styles.chartSubtitle}>{monthLabel}</Text> : null}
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
                                <View style={styles.rangeButtons}>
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
                                            accessibilityState={{
                                                selected: muscleMonths === months,
                                            }}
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
                            </View>
                        )}
                        <View
                            onTouchStart={onLineChartTouchStart}
                            onTouchEnd={onLineChartTouchEnd}
                            style={styles.chartWrapper}
                        >
                            <LineChart
                                data={lineData}
                                width={chartContentWidth}
                                height={chartHeight}
                                adjustToWidth
                                disableScroll
                                curved
                                hideDataPoints
                                startOpacity={0.45}
                                endOpacity={0.05}
                                color={lineColor}
                                dataPointsColor={lineColor}
                                yAxisOffset={axisOffset}
                                maxValue={axisRange}
                                roundToDigits={1}
                                yAxisLabelTexts={yAxisLabelTexts}
                                yAxisColor={Colors.subtitle}
                                xAxisColor={Colors.subtitle}
                                rulesColor="rgba(148, 163, 184, 0.25)"
                                yAxisTextStyle={{ color: Colors.subtitle }}
                                xAxisTextNumberOfLines={1}
                                xAxisLabelTextStyle={{
                                    color: Colors.subtitle,
                                    fontSize: 11,
                                    overflow: 'visible',
                                    textAlign: 'center',
                                    width: 34,
                                }}
                                noOfSections={4}
                                pointerConfig={{
                                    activatePointersOnLongPress: true,
                                    pointerEvents: 'box-only',
                                    onTouchStart: onLineChartTouchStart,
                                    onTouchEnd: onLineChartTouchEnd,
                                    pointerColor: lineColor,
                                    pointerStripColor: 'transparent',
                                    pointerStripWidth: 0,
                                    radius: 5,
                                    autoAdjustPointerLabelPosition: true,
                                    pointerLabelComponent: (items) => {
                                        const point = items?.[0];
                                        if (!point) {
                                            return null;
                                        }

                                        return (
                                            <View style={styles.pointerLabel}>
                                                <Text style={styles.pointerLabelMonth}>
                                                    {point.monthName || point.label}
                                                </Text>
                                                <Text style={styles.pointerLabelValue}>
                                                    {Number(
                                                        point.originalValue.toFixed(1) ??
                                                            point.value.toFixed(1),
                                                    )}
                                                    kg
                                                </Text>
                                            </View>
                                        );
                                    },
                                }}
                            />
                            <Text style={styles.yAxisUnit} pointerEvents="none">
                                [kg]
                            </Text>
                            <Text style={styles.xAxisUnit} pointerEvents="none">
                                [months]
                            </Text>
                        </View>
                        {chart === CHARTS.MUSCLE && (
                            <Text style={styles.endpointValues}>
                                {`Start: ${chartData[0].value.toFixed(1)} kg | Last: ${chartData[chartData.length - 1].value.toFixed(1)} kg`}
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
