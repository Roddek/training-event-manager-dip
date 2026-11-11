import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { Colors } from '@/shared/constants/theme';
import { SwipeToDismiss } from '@/shared/components/ui/SwipeToDismiss';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { AppButton } from '@/shared/components/ui/AppButton';
import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '@/shared/utils/gompertz';
import { generateThomasMartinHeymsfieldData } from '@/shared/utils/thomasMartinHeymsfield';
import { TrackChart } from './components/TrackChart';
import { CHART_OPTIONS } from './constants/trackConstants';
import { getDateKey } from './utils/trackUtils';
import { styles } from './style/styles.js';
import {
    addRemoteChart,
    removeRemoteChart,
    subscribeRemoteDashboard,
    subscribeRemoteDashboardState,
} from '@/services/remoteDashboard';

export default function TrackScreen() {
    const [eventsRaw] = useApi(AXIOS_METHODS.GET, '/event');
    const [tracksRaw, tracksLoading, , refreshTracks] = useApi(AXIOS_METHODS.GET, '/track');
    const [userRaw, , userRequestError] = useApi(AXIOS_METHODS.GET, '/user');
    const [tracks, setTracks] = useState([]);
    const [userProfile, setUserProfile] = useState(null);
    const [muscleError, setMuscleError] = useState(null);
    const [muscleMonths, setMuscleMonths] = useState(12);
    const [fatError, setFatError] = useState(null);
    const [isFabOpen, setIsFabOpen] = useState(false);
    const [isLineChartTouching, setIsLineChartTouching] = useState(false);
    const [initialBodyWeight, setInitialBodyWeight] = useState('');
    const [currentBodyWeightInputs, setCurrentBodyWeightInputs] = useState({});
    const [remoteCharts, setRemoteCharts] = useState([]);
    const [remoteConnection, setRemoteConnection] = useState('connecting');

    useEffect(() => {
        if (userRaw && typeof userRaw === 'object') {
            const profile = userRaw.user ?? userRaw;
            setUserProfile(profile);
            setInitialBodyWeight((previous) =>
                previous === '' && Number.isFinite(profile.weight)
                    ? String(profile.weight)
                    : previous,
            );
            setMuscleError(null);
            setFatError(null);
        }

        if (userRequestError) {
            setMuscleError('Unable to load user profile.');
            setFatError('Unable to load user profile.');
        }
    }, [userRaw, userRequestError]);

    useEffect(() => {
        if (Array.isArray(tracksRaw)) {
            setTracks(tracksRaw);
        }
    }, [tracksRaw]);

    useEffect(() => {
        const unsubscribeConnection = subscribeRemoteDashboard(setRemoteConnection);
        const unsubscribeState = subscribeRemoteDashboardState((state) =>
            setRemoteCharts(state?.charts || []),
        );
        return () => {
            unsubscribeConnection();
            unsubscribeState();
        };
    }, []);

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

    const getMuscleChart = (track) => {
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

            const initialLBM = track.initialLBM;
            if (!Number.isFinite(initialLBM)) {
                return { data: [], error: null, parameters: null };
            }
            const maxLBM = calculateMaxPossibleMuscleMass(height, wrist, ankle, currentBodyFatPct);

            if (initialLBM >= maxLBM) {
                return {
                    data: [],
                    error: 'Your initial LBM must be below the estimated maximum LBM for this model.',
                    parameters: null,
                };
            }

            return {
                ...generateGompertzData({
                    initialCurrentLBM: initialLBM,
                    maxLBM,
                    experienceLevel,
                    startDate: track.startDate,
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
    };

    const getFatChart = (track) => {
        if (!userProfile) {
            return { data: [], error: null, parameters: null };
        }

        try {
            const {
                weight,
                currentBodyFatPct,
                height,
                age,
                activityLevel,
                dailyCalorieIntake,
            } = userProfile;
            const requiredValues = [
                weight,
                currentBodyFatPct,
                height,
                age,
                activityLevel,
                dailyCalorieIntake,
            ];

            if (!requiredValues.every(Number.isFinite)) {
                return {
                    data: [],
                    error: 'Complete your weight, body fat, height, age, activity level and daily calorie intake in your profile.',
                    parameters: null,
                };
            }

            if (
                weight <= 0 ||
                currentBodyFatPct <= 0 ||
                currentBodyFatPct >= 100 ||
                height <= 0 ||
                age <= 0 ||
                activityLevel <= 0 ||
                dailyCalorieIntake <= 0
            ) {
                return {
                    data: [],
                    error: 'Your fat-loss prediction inputs must be greater than zero, and body-fat percentage must be between 0 and 100.',
                    parameters: null,
                };
            }

            const result = generateThomasMartinHeymsfieldData({
                    initialWeightKg: weight,
                    currentBodyFatPct,
                    heightCm: height,
                    ageYears: age,
                    isMale: true,
                    activityMultiplier: activityLevel,
                    dailyCalorieIntake,
                    startDate: track.startDate,
                    months: 48,
                    stepDays: 7,
                });
            const firstNonPositiveIndex = result.data.findIndex(
                (point) => point.fatMassKg <= 0,
            );

            return {
                ...result,
                data:
                    firstNonPositiveIndex === -1
                        ? result.data
                        : result.data.slice(0, firstNonPositiveIndex),
                error: null,
            };
        } catch (error) {
            return {
                data: [],
                error: error.message || 'Unable to calculate fat-loss prediction.',
                parameters: null,
            };
        }
    };

    const createMuscleTrack = (trackId) => {
        const weight = Number(initialBodyWeight);
        const bodyFat = userProfile?.currentBodyFatPct;
        if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(bodyFat)) {
            Alert.alert('Unable to create chart', 'Enter a valid initial body weight.');
            return;
        }

        doApiCall(
            AXIOS_METHODS.PATCH,
            `/track/${trackId}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to create chart', errorMessage || 'Please try again.'),
            {
                initialLBM: calculateCurrentLeanBodyMass(weight, bodyFat),
            },
        );
    };

    const addTrackedLBM = (track, bodyWeight) => {
        const weight = Number(bodyWeight);
        const bodyFat = userProfile?.currentBodyFatPct;
        if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(bodyFat)) {
            Alert.alert('Unable to save body weight', 'Enter a valid current body weight.');
            return;
        }
        doApiCall(
            AXIOS_METHODS.POST,
            `/track/${track.id}/tracked-lbm`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to save body weight', errorMessage || 'Please try again.'),
            { lbm: calculateCurrentLeanBodyMass(weight, bodyFat), date: new Date().toISOString() },
        );
    };

    const addTrackedFatMass = (track, bodyWeight) => {
        const weight = Number(bodyWeight);
        const bodyFat = userProfile?.currentBodyFatPct;
        if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(bodyFat)) {
            Alert.alert('Unable to save body weight', 'Enter a valid current body weight.');
            return;
        }
        doApiCall(
            AXIOS_METHODS.POST,
            `/track/${track.id}/tracked-fat-mass`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to save body weight', errorMessage || 'Please try again.'),
            { fatMassKg: weight * (bodyFat / 100), date: new Date().toISOString() },
        );
    };

    const deleteTrackedLBM = (track, trackedLBMId) => {
        doApiCall(
            AXIOS_METHODS.DELETE,
            `/track/${track.id}/tracked-lbm/${trackedLBMId}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to revert body weight', errorMessage || 'Please try again.'),
        );
    };

    const deleteTrackedFatMass = (track, trackedFatMassId) => {
        doApiCall(
            AXIOS_METHODS.DELETE,
            `/track/${track.id}/tracked-fat-mass/${trackedFatMassId}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to revert body weight', errorMessage || 'Please try again.'),
        );
    };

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

    const createRemoteChart = (track, muscleChart, fatChart) => ({
        instanceId: `${track.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        chartType: track.chartType,
        title:
            CHART_OPTIONS.find((option) => option.key === track.chartType)?.label ||
            track.chartType,
        data: {
            trackId: track.id,
            trackedEvents,
            muscleData: muscleChart.data,
            muscleError: muscleError || muscleChart.error,
            initialLBM: track.initialLBM,
            initialFatMass: fatChart.data[0]?.fatMassKg,
            startDate: track.startDate,
            trackedLBMs: track.trackedLBMs || [],
            trackedFatMasses: track.trackedFatMasses || [],
            muscleMonths,
            fatData: fatChart.data,
            fatError: fatError || fatChart.error,
        },
    });

    const toggleRemoteChart = async (track, muscleChart, fatChart) => {
        const existing = remoteCharts.find((chart) => chart.data?.trackId === track.id);
        try {
            if (existing) {
                await removeRemoteChart(existing.instanceId);
            } else {
                await addRemoteChart(createRemoteChart(track, muscleChart, fatChart));
            }
        } catch (error) {
            Alert.alert('Unable to update dashboard', error.message);
        }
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
            <Text style={styles.remoteStatus}>
                Dashboard: {remoteConnection === 'connected' ? 'connected' : remoteConnection}
            </Text>
            <ScrollView
                contentContainerStyle={styles.scrollView}
                scrollEnabled={!isLineChartTouching}
            >
                {tracks.length === 0 && !tracksLoading ? (
                    <View style={styles.emptyTracks}>
                        <Text style={styles.emptyTracksText}>
                            Add charts to follow your progress
                        </Text>
                    </View>
                ) : (
                    tracks.map((track) => {
                        const muscleChart = getMuscleChart(track);
                        const fatChart = getFatChart(track);

                        return (
                        <View key={track.id} style={styles.chartSpacing}>
                            <SwipeToDismiss
                                borderRadius={20}
                                disabled={isLineChartTouching}
                                onDismiss={() => deleteTrack(track.id)}
                            >
                                {track.chartType === 'muscle' &&
                                !Number.isFinite(track.initialLBM) ? (
                                    <View style={styles.muscleSetup}>
                                        <Text style={styles.setupText}>
                                            Set the body weight you want to use as the starting
                                            point.
                                        </Text>
                                        <FieldWithLabel
                                            label="Initial body weight"
                                            value={initialBodyWeight}
                                            onChangeText={setInitialBodyWeight}
                                            unitLabel="kg"
                                            keyboardType="decimal-pad"
                                        />
                                        <AppButton
                                            label="Create chart"
                                            onPress={() => createMuscleTrack(track.id)}
                                        />
                                    </View>
                                ) : (
                                    <TrackChart
                                        chart={track.chartType}
                                        trackedEvents={trackedEvents}
                                        muscleData={muscleChart.data}
                                        muscleError={muscleError || muscleChart.error}
                                        initialLBM={track.initialLBM}
                                        initialFatMass={fatChart.data[0]?.fatMassKg}
                                        startDate={track.startDate}
                                        trackedLBMs={track.trackedLBMs || []}
                                        trackedFatMasses={track.trackedFatMasses || []}
                                        currentBodyWeightInput={
                                            currentBodyWeightInputs[track.id] || ''
                                        }
                                        onCurrentBodyWeightInputChange={(value) =>
                                            setCurrentBodyWeightInputs((previous) => ({
                                                ...previous,
                                                [track.id]: value,
                                            }))
                                        }
                                        onSaveCurrentBodyWeight={(value) =>
                                            addTrackedLBM(track, value)
                                        }
                                        onRevertCurrentBodyWeight={() =>
                                            track.trackedLBMs?.length &&
                                            deleteTrackedLBM(
                                                track,
                                                track.trackedLBMs[track.trackedLBMs.length - 1].id,
                                            )
                                        }
                                        onSaveCurrentFatMass={(value) =>
                                            addTrackedFatMass(track, value)
                                        }
                                        onRevertCurrentFatMass={() =>
                                            track.trackedFatMasses?.length &&
                                            deleteTrackedFatMass(
                                                track,
                                                track.trackedFatMasses[
                                                    track.trackedFatMasses.length - 1
                                                ].id,
                                            )
                                        }
                                        muscleMonths={muscleMonths}
                                        onMuscleMonthsChange={setMuscleMonths}
                                        fatData={fatChart.data}
                                        fatError={fatError || fatChart.error}
                                        onLineChartTouchStart={() => setIsLineChartTouching(true)}
                                        onLineChartTouchEnd={() => setIsLineChartTouching(false)}
                                        isRemoteChart={remoteCharts.some(
                                            (chart) => chart.data?.trackId === track.id,
                                        )}
                                        onRemoteChartToggle={() =>
                                            toggleRemoteChart(track, muscleChart, fatChart)
                                        }
                                    />
                                )}
                            </SwipeToDismiss>
                        </View>
                        );
                    })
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
