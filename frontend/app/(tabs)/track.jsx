import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-gifted-charts';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { Colors, Fonts } from '@/constants/theme';
import { HEX_COLOR_REGEX } from '@/constants/constants';
import { EventBarChart } from '@/components/charts/EventBarChart';
import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '../../utils/gompertz';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    LinearTransition,
} from 'react-native-reanimated';

const CHARTS = {
    BAR: 'bar',
    PIE: 'pie',
    MUSCLE: 'muscle',
    FAT: 'fat',
};

const CHART_OPTIONS = [
    { key: CHARTS.BAR, label: 'Completed events', icon: 'bar-chart' },
    { key: CHARTS.PIE, label: 'Event distribution', icon: 'pie-chart' },
    { key: CHARTS.MUSCLE, label: 'Muscle gain', icon: 'trending-up' },
    { key: CHARTS.FAT, label: 'Fat loss', icon: 'trending-down' },
];

const FAT_DATA = [
    { value: 92, label: 'W1' },
    { value: 87, label: 'W2' },
    { value: 81, label: 'W3' },
    { value: 76, label: 'W4' },
    { value: 72, label: 'W5' },
    { value: 68, label: 'W6' },
    { value: 65, label: 'W7' },
    { value: 62, label: 'W8' },
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    emptyTracks: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        padding: 32,
    },
    emptyTracksText: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
    },
    scrollView: {
        padding: 16,
        paddingBottom: 120,
    },
    heading: {
        color: Colors.title,
        fontSize: 26,
        fontWeight: '800',
        marginBottom: 4,
    },
    subtitle: {
        color: Colors.subtitle,
        fontSize: 14,
        marginBottom: 16,
    },
    chartCard: {
        alignSelf: 'stretch',
        backgroundColor: Colors.card,
        borderRadius: 20,
        padding: 16,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 5,
    },
    chartSpacing: {
        marginBottom: 12,
    },
    chartTitle: {
        color: Colors.title,
        fontFamily: Fonts.sans,
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 4,
    },
    chartSubtitle: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 13,
        marginBottom: 16,
    },
    rangeSelector: {
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    rangeLabel: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 12,
        fontWeight: '600',
    },
    rangeButton: {
        backgroundColor: Colors.background,
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    rangeButtonActive: {
        backgroundColor: Colors.buttonPrimary,
    },
    rangeButtonText: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 12,
        fontWeight: '700',
    },
    rangeButtonTextActive: {
        color: Colors.white,
    },
    endpointValues: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 12,
        marginTop: 10,
        textAlign: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 220,
    },
    emptyStateText: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    pieChartContainer: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    pieCenterValue: {
        color: Colors.title,
        fontFamily: Fonts.sans,
        fontSize: 24,
        fontWeight: '800',
    },
    pieCenterLabel: {
        color: Colors.subtitle,
        fontFamily: Fonts.sans,
        fontSize: 12,
        marginTop: 2,
    },
    legend: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 12,
        rowGap: 10,
    },
    legendItem: {
        alignItems: 'center',
        flexDirection: 'row',
        marginHorizontal: 8,
        minWidth: 125,
    },
    legendDot: {
        borderRadius: 5,
        height: 10,
        marginRight: 8,
        width: 10,
    },
    legendText: {
        color: Colors.subtitle,
        flexShrink: 1,
        fontFamily: Fonts.sans,
        fontSize: 12,
    },
    fabMenu: {
        position: 'absolute',
        right: 16,
        bottom: 86,
        alignItems: 'flex-end',
        gap: 10,
    },
    option: {
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: 22,
        flexDirection: 'row',
        paddingLeft: 16,
        paddingRight: 6,
        paddingVertical: 6,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.16,
        shadowRadius: 8,
        elevation: 6,
    },
    optionLabel: {
        color: Colors.title,
        fontSize: 14,
        fontWeight: '700',
        marginRight: 10,
    },
    optionIcon: {
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 18,
        height: 36,
        justifyContent: 'center',
        width: 36,
    },
    fab: {
        alignItems: 'center',
        backgroundColor: Colors.buttonPrimary,
        borderRadius: 30,
        elevation: 8,
        height: 60,
        justifyContent: 'center',
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        width: 60,
    },
});

function SwipeToDelete({ children, onDelete }) {
    const translateX = useSharedValue(0);
    const screenWidth = Dimensions.get('window').width;
    const dismissThreshold = Math.max(90, screenWidth * 0.25);

    const gesture = Gesture.Pan()
        .activeOffsetX([-15, 15])
        .failOffsetY([-15, 15])
        .onUpdate((event) => {
            translateX.value = event.translationX;
        })
        .onEnd((event) => {
            const shouldDelete =
                Math.abs(translateX.value) > dismissThreshold || Math.abs(event.velocityX) > 900;

            if (!shouldDelete) {
                translateX.value = withTiming(0, { duration: 180 });
                return;
            }

            const direction = translateX.value >= 0 ? 1 : -1;
            translateX.value = withTiming(
                direction * (screenWidth + 120),
                { duration: 200 },
                (finished) => {
                    if (finished) {
                        runOnJS(onDelete)();
                    }
                },
            );
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <GestureDetector gesture={gesture}>
            <Animated.View style={animatedStyle}>{children}</Animated.View>
        </GestureDetector>
    );
}

const getDateKey = (value) => {
    if (!value) {
        return null;
    }
    if (typeof value === 'string') {
        const dateOnly = value.match(/^\d{4}-\d{2}-\d{2}/);
        if (dateOnly) {
            return dateOnly[0];
        }
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
};

const normalizeChartColor = (value) => {
    if (typeof value !== 'string') {
        return Colors.currentDay;
    }

    const color = value.trim();
    return HEX_COLOR_REGEX.test(color) ? color : Colors.currentDay;
};

function TrackChart({ chart, trackedEvents, muscleData, muscleError, muscleMonths, onMuscleMonthsChange }) {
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

export default function TrackScreen() {
    const [eventsRaw] = useApi(AXIOS_METHODS.GET, '/event');
    const [tracksRaw, tracksLoading, , refreshTracks] = useApi(AXIOS_METHODS.GET, '/track');
    const [userRaw, , userRequestError] = useApi(AXIOS_METHODS.GET, '/user');
    const [tracks, setTracks] = useState([]);
    const [userProfile, setUserProfile] = useState(null);
    const [muscleError, setMuscleError] = useState(null);
    const [muscleMonths, setMuscleMonths] = useState(12);
    const [isFabOpen, setIsFabOpen] = useState(false);

    useEffect(() => {
        if (userRaw && typeof userRaw === 'object') {
            setUserProfile(userRaw.user ?? userRaw);
            setMuscleError(null);
        }

        if (userRequestError) {
            setMuscleError('Unable to load user profile.');
        }
    }, [userRaw, userRequestError]);

    useEffect(() => {
        if (Array.isArray(tracksRaw)) {
            setTracks(tracksRaw);
        }
    }, [tracksRaw]);

    const trackedEvents = useMemo(() => {
        const events = Array.isArray(eventsRaw)
            ? eventsRaw
            : Array.isArray(eventsRaw?.events)
              ? eventsRaw.events
              : [];

        const uniqueEvents = new Map();

        events
            .map((event) => {
                const date = getDateKey(event.date);
                return date
                    ? {
                          name: event.name || 'Unnamed event',
                          month: date.slice(0, 7),
                          date,
                          tagId: event.tag?.id || '',
                          tagColor: event.tag?.color,
                      }
                    : null;
            })
            .filter(Boolean)
            .forEach((event) => {
                const key = `${event.name}\u0000${event.date}\u0000${event.tagId}`;
                if (!uniqueEvents.has(key)) {
                    uniqueEvents.set(key, event);
                }
            });

        return Array.from(uniqueEvents.values()).sort((first, second) =>
            second.date.localeCompare(first.date),
        );
    }, [eventsRaw]);

    const muscleChart = useMemo(() => {
        if (!userProfile) {
            return { data: [], error: null, parameters: null };
        }

        try {
            const { weight, currentBodyFatPct, height, wrist, ankle, experienceLevel } =
                userProfile;
            const requiredValues = [
                weight,
                currentBodyFatPct,
                height,
                wrist,
                ankle,
                experienceLevel,
            ];

            if (!requiredValues.every(Number.isFinite)) {
                return {
                    data: [],
                    error: 'Complete your weight, body fat, height, wrist, ankle and training experience in your profile.',
                    parameters: null,
                };
            }

            if (weight <= 0 || currentBodyFatPct < 0 || currentBodyFatPct >= 100) {
                return {
                    data: [],
                    error: 'Your weight or body-fat percentage is invalid.',
                    parameters: null,
                };
            }

            const currentLBM = calculateCurrentLeanBodyMass(weight, currentBodyFatPct);
            const maxLBM = calculateMaxPossibleMuscleMass(height, wrist, ankle, currentBodyFatPct);

            if (currentLBM >= maxLBM) {
                return {
                    data: [],
                    error: 'Your current LBM must be below the estimated maximum LBM for this model.',
                    parameters: null,
                };
            }

            return {
                ...generateGompertzData({
                    currentLBM,
                    maxLBM,
                    experienceLevel,
                    months: muscleMonths,
                    stepMonths: 1,
                }),
                error: null,
            };
        } catch (error) {
            return {
                data: [],
                error: error.message || 'Unable to calculate muscle-growth prediction.',
                parameters: null,
            };
        }
    }, [userProfile, muscleMonths]);

    const selectChart = (chartType) => {
        setIsFabOpen(false);
        doApiCall(
            AXIOS_METHODS.POST,
            '/track',
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to add chart', errorMessage || 'Please try again.'),
            { chartType },
        );
    };

    const deleteTrack = (trackId) => {
        setTracks((previous) => previous.filter((track) => track.id !== trackId));
        doApiCall(
            AXIOS_METHODS.DELETE,
            `/track/${trackId}`,
            () => refreshTracks(),
            (errorMessage) => {
                Alert.alert('Unable to delete chart', errorMessage || 'Please try again.');
                refreshTracks();
            },
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollView}>
                {tracks.length === 0 && !tracksLoading ? (
                    <View style={styles.emptyTracks}>
                        <Text style={styles.emptyTracksText}>
                            Add charts to follow your progress
                        </Text>
                    </View>
                ) : (
                    tracks.map((track) => (
                        <SwipeToDelete key={track.id} onDelete={() => deleteTrack(track.id)}>
                            <View style={styles.chartSpacing}>
                                <TrackChart
                                    chart={track.chartType}
                                    trackedEvents={trackedEvents}
                                    muscleData={muscleChart.data}
                                    muscleError={muscleError || muscleChart.error}
                                    muscleMonths={muscleMonths}
                                    onMuscleMonthsChange={setMuscleMonths}
                                />
                            </View>
                        </SwipeToDelete>
                    ))
                )}
            </ScrollView>
            <View style={styles.fabMenu}>
                {isFabOpen &&
                    CHART_OPTIONS.map((option) => (
                        <Pressable
                            key={option.key}
                            accessibilityRole="button"
                            accessibilityLabel={`Show ${option.label} chart`}
                            onPress={() => selectChart(option.key)}
                            style={styles.option}
                        >
                            <Text style={styles.optionLabel}>{option.label}</Text>
                            <View style={styles.optionIcon}>
                                <Ionicons
                                    name={option.icon}
                                    size={20}
                                    color={Colors.buttonPrimary}
                                />
                            </View>
                        </Pressable>
                    ))}
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isFabOpen ? 'Close chart menu' : 'Open chart menu'}
                    onPress={() => setIsFabOpen((open) => !open)}
                    style={styles.fab}
                >
                    <Ionicons
                        name={isFabOpen ? 'close' : 'stats-chart'}
                        size={28}
                        color={Colors.white}
                    />
                </Pressable>
            </View>
        </View>
    );
}
