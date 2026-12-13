import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from '@/shared/components/charts/giftedCharts';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { Colors, Fonts } from '@/shared/constants/theme';
import { EventBarChart } from '@/shared/components/charts/EventBarChart';
import { MeasurementChart } from './MeasurementChart';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { calculateMonthPosition } from '@/shared/utils/bodyComposition';
import { CHARTS, CHART_OPTIONS } from '../constants/trackConstants';
import { normalizeChartColor } from '../utils/trackUtils';
import { styles } from '../style/styles.js';

export function TrackChart({
    chart,
    trackedEvents,
    muscleData,
    muscleError,
    initialLBM,
    initialFatMass,
    startDate,
    trackedLBMs,
    trackedFatMasses,
    currentBodyWeightInput,
    onCurrentBodyWeightInputChange,
    onSaveCurrentBodyWeight,
    onRevertCurrentBodyWeight,
    onSaveCurrentFatMass,
    onRevertCurrentFatMass,
    muscleMonths,
    onMuscleMonthsChange,
    onLineChartTouchStart,
    onLineChartTouchEnd,
    fatData,
    fatError,
    isOnDashboard,
    onToggleDashboard,
    measurementTrack,
    onMeasurementChartTouchStart,
    onMeasurementChartTouchEnd,
    measurementModalVisible,
    selectedMeasurementTypes,
    onOpenMeasurementModal,
    onCloseMeasurementModal,
    onAddMeasurementType,
    onReorderMeasurementTypes,
    onSaveMeasurement,
    onUpdateColor,
}) {
    const [chartWidth, setChartWidth] = useState(0);
    const [isInfoVisible, setIsInfoVisible] = useState(false);
    const [selectedTrackedLBMKey, setSelectedTrackedLBMKey] = useState(null);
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
    const lineChartHeight = chartContentWidth > 0 ? chartContentWidth * 9 / 16 : 0;
    const yAxisWidth = 40;
    const pointerLabelWidth = 104;
    const pointerLabelHeight = 50;
    const plotWidth = Math.max(chartContentWidth - yAxisWidth, 0);
    const chartData = chart === CHARTS.MUSCLE ? muscleData : chart === CHARTS.FAT ? fatData : [];

    const lastFatPoint = chartData?.[chartData.length - 1];
    const fatDisplayMonths =
        lastFatPoint && Number.isFinite(lastFatPoint.day)
            ? Math.max(lastFatPoint.day / 30.4375, 1)
            : 1;
    const activeMonths = chart === CHARTS.FAT ? fatDisplayMonths : muscleMonths;
    const isBodyComposition = chart === CHARTS.MUSCLE || chart === CHARTS.FAT;
    const title = CHART_OPTIONS.find((option) => option.key === chart)?.label;
    const monthLabel = latestMonth ? `${latestMonth} (last productive month)` : 'No event data yet';
    const totalEvents = eventCounts.reduce((total, event) => total + event.value, 0);
    const lineColor = chart === CHARTS.MUSCLE ? Colors.currentDay : '#dc2626';
    const formatDayMonth = (date) => {
        const value = new Date(date);
        if (Number.isNaN(value.getTime())) return '';
        return `${String(value.getUTCMonth() + 1).padStart(2, '0')}. ${String(value.getUTCDate()).padStart(2, '0')}.`;
    };
    const xAxisLabelTextStyle = {
        color: Colors.subtitle,
        fontSize: 11,
        overflow: 'visible',
        textAlign: 'center',
        width: 58,
    };
    const lineValues = [
        ...(chartData?.map((point) =>
            chart === CHARTS.FAT ? point.fatMassKg : point.value,
        ) ?? []),
        ...(chart === CHARTS.MUSCLE ? (trackedLBMs || []).map((point) => point.lbm) : []),
        ...(chart === CHARTS.FAT
            ? (trackedFatMasses || []).map((point) => point.fatMassKg)
            : []),
    ];
    const trackedCompositionValues = chart === CHARTS.FAT
        ? (trackedFatMasses || []).map((point) => point.fatMassKg)
        : chart === CHARTS.MUSCLE
            ? (trackedLBMs || []).map((point) => point.lbm)
            : [];
    const generatedCompositionMinimum = chart === CHARTS.FAT && lastFatPoint
        ? lastFatPoint.fatMassKg
        : chart === CHARTS.MUSCLE && chartData?.[0]
            ? chartData[0].value
            : null;
    const compositionAxisMinimum = Number.isFinite(generatedCompositionMinimum)
        ? Math.min(generatedCompositionMinimum, ...trackedCompositionValues)
        : null;
    const lineMinimum = Number.isFinite(compositionAxisMinimum)
        ? compositionAxisMinimum
        : (lineValues.length > 0 ? Math.min(...lineValues) : 0);
    const lineMaximum = lineValues.length > 0 ? Math.max(...lineValues) : 1;
    const lineRange = Math.max(lineMaximum - lineMinimum, 0.1);
    const axisRange = isBodyComposition ? lineRange : lineRange * 3;
    const axisOffset = isBodyComposition
        ? lineMinimum
        : (lineMinimum + lineMaximum) / 2 - axisRange / 2;
    const yAxisLabelTexts = Array.from({ length: 5 }, (_, index) =>
        (axisOffset + (axisRange / 4) * index).toFixed(1),
    );
    const dateTickIndexes = new Set(
        (chartData ?? []).reduce((indexes, point, index) => {
            if (Number.isFinite(point.day) && point.day % 14 === 0) {
                indexes.push(index);
            }
            return indexes;
        }, []),
    );
    const lineData = (chartData ?? []).map((point, index) => {
        const fallbackDate = startDate && Number.isFinite(point.day)
            ? new Date(new Date(startDate).getTime() + point.day * 86400000)
            : null;
        const parsedDate = point.date ? new Date(point.date) : null;
        const currentDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : fallbackDate;
        const isDateTick = dateTickIndexes.has(index);
        const label = chart === CHARTS.FAT
            ? isDateTick && currentDate
                ? formatDayMonth(currentDate)
                : ''
            : point.label;

        return {
            ...point,
            value: chart === CHARTS.FAT ? point.fatMassKg : point.value,
            originalValue: chart === CHARTS.FAT ? point.fatMassKg : point.value,
            label,
            labelTextStyle: index === 0
                ? { ...xAxisLabelTextStyle, transform: [{ translateX: 8 }] }
                : undefined,
            monthName: chart === CHARTS.FAT && currentDate
                ? formatDayMonth(currentDate)
                : currentDate
                    ? currentDate.toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric',
                          timeZone: 'UTC',
                      })
                    : point.monthName,
        };
    });

    const trackedDots = (chart === CHARTS.MUSCLE ? trackedLBMs : trackedFatMasses || [])
        .map((point, index) => {
            const pointDate = new Date(point.date);
            const normalizedDate = Number.isNaN(pointDate.getTime()) && startDate
                ? new Date(startDate)
                : pointDate;
            const monthPosition = chart === CHARTS.FAT && startDate && lastFatPoint
                ? Math.max(
                      0,
                      (normalizedDate.getTime() - new Date(startDate).getTime()) /
                          86400000 /
                          Math.max(lastFatPoint.day, 1),
                  ) * activeMonths
                : calculateMonthPosition(normalizedDate, startDate);

            return {
                ...point,
                date: normalizedDate.toISOString(),
                key: `${point.id || point.date}-${index}`,
                monthPosition,
            };
        })
        .filter(
            (point) =>
                Number.isFinite(point.monthPosition) &&
                point.monthPosition >= 0 &&
                point.monthPosition <= activeMonths,
        )
        .map((point) => ({
            ...point,
            left: yAxisWidth + (plotWidth * point.monthPosition) / Math.max(activeMonths, 1),
            top: lineChartHeight -
                (((point.lbm ?? point.fatMassKg) - axisOffset) / axisRange) * lineChartHeight,
        }));

    const selectedTrackedDot = trackedDots.find((dot) => dot.key === selectedTrackedLBMKey);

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
                    <View style={styles.chartActions}>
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
                                        ? 'Gompertz model predicts lean body mass development.'
                                        : 'Wishnofsky-based model estimates body-weight changes from daily energy balance.'}
                                </Text>
                            </View>
                        ) : null}
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${isOnDashboard ? 'Remove' : 'Add'} ${title} ${isOnDashboard ? 'from' : 'to'} dashboard`}
                            onPress={onToggleDashboard}
                            style={styles.infoButton}
                        >
                            <Ionicons
                                name="desktop-outline"
                                size={20}
                                color={isOnDashboard ? Colors.buttonPrimary : Colors.black}
                            />
                        </Pressable>
                    </View>
                ) : null}
                {!isBodyComposition ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${isOnDashboard ? 'Remove' : 'Add'} ${title} ${isOnDashboard ? 'from' : 'to'} dashboard`}
                        onPress={onToggleDashboard}
                        style={styles.infoButton}
                    >
                        <Ionicons name="desktop-outline" size={20} color={isOnDashboard ? Colors.buttonPrimary : Colors.black} />
                    </Pressable>
                ) : null}
            </View>
            {!isBodyComposition && chart !== CHARTS.MEASUREMENT ? (
                <Text style={styles.chartSubtitle}>{monthLabel}</Text>
            ) : null}
            {chart === CHARTS.MEASUREMENT ? (
                <MeasurementChart
                    track={measurementTrack}
                    onChartTouchStart={onMeasurementChartTouchStart}
                    onChartTouchEnd={onMeasurementChartTouchEnd}
                    openModal={measurementModalVisible}
                    selectedTypes={selectedMeasurementTypes}
                    onOpenModal={onOpenMeasurementModal}
                    onCloseModal={onCloseMeasurementModal}
                    onAddType={onAddMeasurementType}
                    onReorderTypes={onReorderMeasurementTypes}
                    onSaveMeasurement={onSaveMeasurement}
                    onUpdateColor={onUpdateColor}
                />
            ) : isBodyComposition ? (
                !chartData || chartData.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>
                            {chart === CHARTS.MUSCLE
                                ? muscleError || 'Loading muscle-growth prediction...'
                                : fatError || 'No fat-loss prediction data is available.'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {(chart === CHARTS.MUSCLE || chart === CHARTS.FAT) && (
                            <>
                                <View style={styles.initialValueRow}>
                                    <Text style={styles.initialValueLabel}>
                                        {chart === CHARTS.MUSCLE
                                            ? 'Initial LBM'
                                            : 'Initial fat mass'}
                                    </Text>
                                    <Text style={styles.initialValue}>
                                        {(chart === CHARTS.MUSCLE
                                            ? initialLBM
                                            : initialFatMass
                                        ).toFixed(1)}{' '}
                                        kg
                                    </Text>
                                </View>
                                <View style={styles.currentLBMRow}>
                                    <FieldWithLabel
                                        label="Current body weight"
                                        value={currentBodyWeightInput}
                                        onChangeText={onCurrentBodyWeightInputChange}
                                        unitLabel="kg"
                                        keyboardType="decimal-pad"
                                        containerStyle={styles.currentLBMField}
                                    />
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel="Save current body weight"
                                        onPress={() => {
                                            const value = Number(currentBodyWeightInput);
                                            if (Number.isFinite(value) && value > 0) {
                                                if (chart === CHARTS.MUSCLE) {
                                                    onSaveCurrentBodyWeight(value);
                                                } else {
                                                    onSaveCurrentFatMass(value);
                                                }
                                                onCurrentBodyWeightInputChange('');
                                            }
                                        }}
                                        style={styles.iconButton}
                                    >
                                        <Ionicons name="checkmark" size={22} color={Colors.white} />
                                    </Pressable>
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel="Remove last body weight"
                                        disabled={
                                            chart === CHARTS.MUSCLE
                                                ? !trackedLBMs?.length
                                                : !trackedFatMasses?.length
                                        }
                                        onPress={
                                            chart === CHARTS.MUSCLE
                                                ? onRevertCurrentBodyWeight
                                                : onRevertCurrentFatMass
                                        }
                                        style={[
                                            styles.iconButton,
                                            (chart === CHARTS.MUSCLE
                                                ? !trackedLBMs?.length
                                                : !trackedFatMasses?.length) &&
                                                styles.iconButtonDisabled,
                                        ]}
                                    >
                                        <Ionicons
                                            name="return-up-back"
                                            size={22}
                                            color={Colors.white}
                                        />
                                    </Pressable>
                                </View>
                            </>
                        )}
                        {chart === CHARTS.MUSCLE && (
                            <View style={styles.rangeSelector}>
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
                                                selected: activeMonths === months,
                                            }}
                                            onPress={() => onMuscleMonthsChange(months)}
                                            style={[
                                                styles.rangeButton,
                                                activeMonths === months && styles.rangeButtonActive,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.rangeButtonText,
                                                    activeMonths === months &&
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
                                height={lineChartHeight}
                                initialSpacing={0}
                                endSpacing={0}
                                spacing={
                                    chart === CHARTS.MUSCLE
                                        ? plotWidth / Math.max(muscleMonths, 1)
                                        : plotWidth / Math.max(lineData.length - 1, 1)
                                }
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
                                yAxisLabelWidth={yAxisWidth}
                                yAxisColor={Colors.subtitle}
                                xAxisColor={Colors.subtitle}
                                rulesColor="rgba(148, 163, 184, 0.25)"
                                yAxisTextStyle={{ color: Colors.subtitle }}
                                xAxisTextNumberOfLines={1}
                                xAxisLabelTextStyle={xAxisLabelTextStyle}
                                noOfSections={4}
                                pointerConfig={{
                                    activatePointersOnLongPress: true,
                                    pointerEvents: 'box-only',
                                    onTouchStart: onLineChartTouchStart,
                                    onTouchEnd: onLineChartTouchEnd,
                                    pointerColor: lineColor,
                                    pointerStripColor: 'transparent',
                                    pointerStripWidth: 0,
                                    pointerLabelWidth,
                                    pointerLabelHeight,
                                    radius: 5,
                                    autoAdjustPointerLabelPosition: true,
                                    pointerLabelComponent: (items) => {
                                        const point = items?.[0];
                                        if (!point) {
                                            return null;
                                        }

                                        return (
                                            <View
                                                style={[
                                                    styles.pointerLabel,
                                                    { borderColor: lineColor, width: pointerLabelWidth },
                                                ]}
                                            >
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
                            {(chart === CHARTS.MUSCLE || chart === CHARTS.FAT) &&
                                trackedDots.map((dot) => (
                                    <Pressable
                                        key={dot.key}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Show measurement from ${dot.date}`}
                                        accessibilityHint={`Displays the measured ${
                                            chart === CHARTS.MUSCLE ? 'lean body' : 'fat'
                                        } mass`}
                                        hitSlop={10}
                                        onPress={() =>
                                            setSelectedTrackedLBMKey((previous) =>
                                                previous === dot.key ? null : dot.key,
                                            )
                                        }
                                        style={[
                                            styles.trackedDot,
                                            {
                                                backgroundColor: lineColor,
                                                borderColor: lineColor,
                                                position: 'absolute',
                                                left: dot.left - 5,
                                                top: dot.top - 5,
                                                zIndex: 2,
                                            },
                                        ]}
                                    />
                                ))}
                            {isBodyComposition && selectedTrackedDot && (
                                <View
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        left: Math.max(
                                            4,
                                            Math.min(
                                                selectedTrackedDot.left - 50,
                                                chartContentWidth - 104,
                                            ),
                                        ),
                                        top: Math.max(4, selectedTrackedDot.top - 58),
                                        zIndex: 10,
                                    }}
                                >
                                    <View style={[styles.pointerLabel, { borderColor: lineColor }]}>
                                        <Text style={styles.pointerLabelMonth}>
                                            {chart === CHARTS.FAT
                                                ? formatDayMonth(selectedTrackedDot.date)
                                                : new Date(selectedTrackedDot.date).toLocaleDateString(
                                                      undefined,
                                                      {
                                                          year: 'numeric',
                                                          month: 'short',
                                                          day: 'numeric',
                                                      },
                                                  )}
                                        </Text>

                                        <Text style={styles.pointerLabelValue}>
                                            {(
                                        selectedTrackedDot.lbm ??
                                        selectedTrackedDot.fatMassKg
                                            ).toFixed(1)}{' '}
                                            kg
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </View>
                        {(chart === CHARTS.MUSCLE || chart === CHARTS.FAT) && (
                            <Text style={styles.endpointValues}>
                                {`Start: ${(chart === CHARTS.FAT
                                    ? chartData[0].fatMassKg
                                    : chartData[0].value
                                ).toFixed(1)} kg | Last: ${(chart === CHARTS.FAT
                                    ? chartData[chartData.length - 1].fatMassKg
                                    : chartData[chartData.length - 1].value
                                ).toFixed(1)} kg`}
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
