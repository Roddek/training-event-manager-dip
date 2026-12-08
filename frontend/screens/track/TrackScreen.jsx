import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { AXIOS_METHODS, BASE_URL, doApiCall, useApi } from '@/hooks/useApi';
import { subscribeToDashboard } from '@/services/dashboardSocket';
import { SwipeToDismiss } from '@/shared/components/ui/SwipeToDismiss';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { AppButton } from '@/shared/components/ui/AppButton';
import { OptionFab } from '@/shared/components/ui/OptionFab';
import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '@/shared/utils/gompertz';
import { generateThomasMartinHeymsfieldData } from '@/shared/utils/thomasMartinHeymsfield';
import { TrackChart } from './components/TrackChart';
import { CHART_OPTIONS } from './constants/trackConstants';
import { buildBodyCompositionTrackUpdate, getDateKey } from './utils/trackUtils';
import { styles } from './style/styles.js';

export default function TrackScreen() {
    const [eventsRaw, , , refreshEvents] = useApi(AXIOS_METHODS.GET, '/event');
    const [tracksRaw, tracksLoading, , refreshTracks] = useApi(AXIOS_METHODS.GET, '/track');
    const [dashboardRaw, , , refreshDashboard] = useApi(
        AXIOS_METHODS.GET,
        '/dashboard',
    );
    const [userRaw, , userRequestError, refreshUser] = useApi(AXIOS_METHODS.GET, '/user');
    const [tracks, setTracks] = useState([]);
    const [userProfile, setUserProfile] = useState(null);
    const [muscleError, setMuscleError] = useState(null);
    const [muscleMonths, setMuscleMonths] = useState(12);
    const [fatError, setFatError] = useState(null);
    const [isLineChartTouching, setIsLineChartTouching] = useState(false);
    const [isMeasurementChartTouching, setIsMeasurementChartTouching] = useState(false);
    const [currentBodyWeightInputs, setCurrentBodyWeightInputs] = useState({});
    const [measurementModalTrackId, setMeasurementModalTrackId] = useState(null);
    const [measurementTypesByTrack, setMeasurementTypesByTrack] = useState({});
    const dashboardChartIds = useMemo(
        () => new Set((dashboardRaw?.charts || []).map((chart) => chart.id)),
        [dashboardRaw],
    );

    useEffect(() => {
        const refreshChartData = () => {
            refreshTracks();
            refreshDashboard();
            refreshEvents();
            refreshUser();
        };
        return subscribeToDashboard(refreshChartData, refreshChartData, BASE_URL);
    }, [refreshDashboard, refreshEvents, refreshTracks, refreshUser]);

    useEffect(() => {
        if (userRaw && typeof userRaw === 'object') {
            const profile = userRaw.user ?? userRaw;
            setUserProfile(profile);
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
            const { currentBodyFatPct, height, wrist, ankle, experienceLevel } = userProfile;
            const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
                ? track.initialBodyFatPct
                : currentBodyFatPct;
            const requiredValues = [
                bodyFatPct,
                height,
                wrist,
                ankle,
                experienceLevel,
            ];

            if (!requiredValues.every(Number.isFinite)) {
                return {
                    data: [],
                    error: 'Complete your body fat, height, wrist, ankle and training experience in your profile.',
                    parameters: null,
                };
            }

            if (bodyFatPct < 0 || bodyFatPct >= 100) {
                return {
                    data: [],
                    error: 'Your body-fat percentage is invalid.',
                    parameters: null,
                };
            }

            const initialLBM =
                Number.isFinite(track.initialWeight) && Number.isFinite(bodyFatPct)
                    ? calculateCurrentLeanBodyMass(track.initialWeight, bodyFatPct)
                    : NaN;
            if (!Number.isFinite(initialLBM)) {
                return { data: [], error: null, parameters: null };
            }
            const maxLBM = calculateMaxPossibleMuscleMass(height, wrist, ankle, bodyFatPct);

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
                currentBodyFatPct: profileBodyFatPct,
                height,
                age,
                activityLevel,
                dailyCalorieIntake,
            } = userProfile;
            const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
                ? track.initialBodyFatPct
                : profileBodyFatPct;
            const requiredValues = [
                track.initialWeight,
                bodyFatPct,
                height,
                age,
                activityLevel,
                dailyCalorieIntake,
            ];

            if (!requiredValues.every(Number.isFinite)) {
                return {
                    data: [],
                    error: 'Enter an initial body weight and complete your body fat, height, age, activity level and daily calorie intake in your profile.',
                    parameters: null,
                };
            }

            if (
                track.initialWeight <= 0 ||
                bodyFatPct <= 0 ||
                bodyFatPct >= 100 ||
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
                    initialWeightKg: track.initialWeight,
                    currentBodyFatPct: bodyFatPct,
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

    const createMuscleTrack = (track) => {
        const weight = Number(userProfile?.weight);
        const bodyFat = Number.isFinite(track.initialBodyFatPct)
            ? track.initialBodyFatPct
            : userProfile?.currentBodyFatPct;
        if (
            !Number.isFinite(weight) ||
            weight <= 0 ||
            !Number.isFinite(bodyFat) ||
            bodyFat < 0 ||
            bodyFat >= 100
        ) {
            Alert.alert('Unable to create chart', 'Add a valid weight and body-fat percentage to your profile.');
            return;
        }

        doApiCall(
            AXIOS_METHODS.PATCH,
            `/track/${track.id}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to create chart', errorMessage || 'Please try again.'),
            buildBodyCompositionTrackUpdate(weight, bodyFat),
        );
    };

    const createFatTrack = (track) => {
        const weight = Number(userProfile?.weight);
        const bodyFat = Number.isFinite(track.initialBodyFatPct)
            ? track.initialBodyFatPct
            : userProfile?.currentBodyFatPct;
        if (
            !Number.isFinite(weight) ||
            weight <= 0 ||
            !Number.isFinite(bodyFat) ||
            bodyFat <= 0 ||
            bodyFat >= 100
        ) {
            Alert.alert('Unable to create chart', 'Add a valid weight and body-fat percentage to your profile.');
            return;
        }

        doApiCall(
            AXIOS_METHODS.PATCH,
            `/track/${track.id}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to create chart', errorMessage || 'Please try again.'),
            buildBodyCompositionTrackUpdate(weight, bodyFat),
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
            `/track/${track.id}/data`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to save body weight', errorMessage || 'Please try again.'),
            { type: 'lbm', value: calculateCurrentLeanBodyMass(weight, bodyFat), date: new Date().toISOString() },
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
            `/track/${track.id}/data`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to save body weight', errorMessage || 'Please try again.'),
            { type: 'fatMass', value: weight * (bodyFat / 100), date: new Date().toISOString() },
        );
    };

    const deleteTrackedLBM = (track, trackedLBMId) => {
        doApiCall(
            AXIOS_METHODS.DELETE,
            `/track/${track.id}/data/${trackedLBMId}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to revert body weight', errorMessage || 'Please try again.'),
        );
    };

    const deleteTrackedFatMass = (track, trackedFatMassId) => {
        doApiCall(
            AXIOS_METHODS.DELETE,
            `/track/${track.id}/data/${trackedFatMassId}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to revert body weight', errorMessage || 'Please try again.'),
        );
    };

    const selectChart = (chartType) => {
        const bodyFatPct = userProfile?.currentBodyFatPct;
        const bodyWeight = userProfile?.weight;
        doApiCall(
            AXIOS_METHODS.POST,
            '/track',
            (responseData) => {
                refreshTracks();
                if (chartType === 'measurement' && responseData?.id) {
                    setMeasurementModalTrackId(responseData.id);
                }
            },
            (errorMessage) =>
                Alert.alert('Unable to add chart', errorMessage || 'Please try again.'),
            {
                chartType,
                ...(['muscle', 'fat'].includes(chartType) &&
                Number.isFinite(bodyFatPct)
                    ? { initialBodyFatPct: bodyFatPct }
                    : {}),
                ...(['muscle', 'fat'].includes(chartType) &&
                Number.isFinite(bodyWeight) &&
                bodyWeight > 0
                    ? { initialWeight: bodyWeight }
                    : {}),
            },
        );
    };

    const saveMeasurement = (track, measurement, onSaved) => {
        doApiCall(
            AXIOS_METHODS.PATCH,
            `/track/${track.id}`,
            () => {
                refreshTracks();
                if (measurement.type === 'bodyFatPct') {
                    doApiCall(
                        AXIOS_METHODS.PATCH,
                        '/user',
                        () => {},
                        (errorMessage) =>
                            Alert.alert(
                                'Unable to update profile',
                                errorMessage || 'Please try again.',
                            ),
                        { currentBodyFatPct: measurement.value },
                    );
                }
                onSaved?.();
            },
            (errorMessage) =>
                Alert.alert('Unable to save measurement', errorMessage || 'Please try again.'),
            {
                measurementType: measurement.type,
                value: measurement.value,
                date: new Date().toISOString(),
            },
        );
    };

    const updateMeasurementColor = (track, measurementType, color) => {
        doApiCall(
            AXIOS_METHODS.PATCH,
            `/track/${track.id}`,
            () => refreshTracks(),
            (errorMessage) =>
                Alert.alert('Unable to save chart color', errorMessage || 'Please try again.'),
            { measurementType, color },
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

    const toggleDashboardChart = (trackId) => {
        const selected = dashboardChartIds.has(trackId);
        doApiCall(
            selected ? AXIOS_METHODS.DELETE : AXIOS_METHODS.POST,
            selected ? `/dashboard/charts/${trackId}` : '/dashboard/charts',
            () => refreshDashboard(),
            (errorMessage) =>
                Alert.alert(
                    'Unable to update dashboard',
                    errorMessage || 'Please try again.',
                ),
            selected ? undefined : { trackId },
        );
    };

    return (
        <View style={styles.container}>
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
                        const initialBodyFatPct = Number.isFinite(track.initialBodyFatPct)
                            ? track.initialBodyFatPct
                            : userProfile?.currentBodyFatPct;
                        const initialLBM =
                            Number.isFinite(track.initialWeight) &&
                            Number.isFinite(initialBodyFatPct)
                                ? calculateCurrentLeanBodyMass(
                                      track.initialWeight,
                                      initialBodyFatPct,
                                  )
                                : NaN;
                        const trackedLBMs = (track.trackedDatas || [])
                            .filter((item) => item.type === 'lbm')
                            .map((item) => ({ id: item.id, lbm: item.value, date: item.date }));
                        const trackedFatMasses = (track.trackedDatas || [])
                            .filter((item) => item.type === 'fatMass')
                            .map((item) => ({
                                id: item.id,
                                fatMassKg: item.value,
                                date: item.date,
                            }));

                        return (
                        <View key={track.id} style={styles.chartSpacing}>
                            <SwipeToDismiss
                                borderRadius={20}
                                disabled={isLineChartTouching || isMeasurementChartTouching}
                                onDismiss={() => deleteTrack(track.id)}
                            >
                                {track.chartType === 'muscle' &&
                                !Number.isFinite(track.initialWeight) ? (
                                    <View style={[styles.chartCard, styles.muscleSetup]}>
                                        <Text style={styles.setupText}>
                                            Use your profile weight as the starting point.
                                        </Text>
                                        <AppButton
                                            label="Create chart"
                                            onPress={() => createMuscleTrack(track)}
                                        />
                                    </View>
                                ) : track.chartType === 'fat' &&
                                  !Number.isFinite(track.initialWeight) ? (
                                    <View style={[styles.chartCard, styles.muscleSetup]}>
                                        <Text style={styles.setupText}>
                                            Use your profile weight as the starting point.
                                        </Text>
                                        <AppButton
                                            label="Create chart"
                                            onPress={() => createFatTrack(track)}
                                        />
                                    </View>
                                ) : (
                                    <TrackChart
                                        chart={track.chartType}
                                        trackedEvents={trackedEvents}
                                        muscleData={muscleChart.data}
                                        muscleError={muscleError || muscleChart.error}
                                        initialLBM={initialLBM}
                                        initialFatMass={fatChart.data[0]?.fatMassKg}
                                        startDate={track.startDate}
                                        trackedLBMs={trackedLBMs}
                                        trackedFatMasses={trackedFatMasses}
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
                                            trackedLBMs.length &&
                                            deleteTrackedLBM(
                                                track,
                                                trackedLBMs[trackedLBMs.length - 1].id,
                                            )
                                        }
                                        onSaveCurrentFatMass={(value) =>
                                            addTrackedFatMass(track, value)
                                        }
                                        onRevertCurrentFatMass={() =>
                                            trackedFatMasses.length &&
                                            deleteTrackedFatMass(
                                                track,
                                                trackedFatMasses[trackedFatMasses.length - 1].id,
                                            )
                                        }
                                        muscleMonths={muscleMonths}
                                        onMuscleMonthsChange={setMuscleMonths}
                                        fatData={fatChart.data}
                                        fatError={fatError || fatChart.error}
                                        onLineChartTouchStart={() => setIsLineChartTouching(true)}
                                        onLineChartTouchEnd={() => setIsLineChartTouching(false)}
                                        isOnDashboard={dashboardChartIds.has(track.id)}
                                        onToggleDashboard={() => toggleDashboardChart(track.id)}
                                        measurementTrack={track}
                                        onMeasurementChartTouchStart={() =>
                                            setIsMeasurementChartTouching(true)
                                        }
                                        onMeasurementChartTouchEnd={() =>
                                            setIsMeasurementChartTouching(false)
                                        }
                                        measurementModalVisible={measurementModalTrackId === track.id}
                                        selectedMeasurementTypes={
                                            measurementTypesByTrack[track.id] || []
                                        }
                                        onOpenMeasurementModal={() => setMeasurementModalTrackId(track.id)}
                                        onCloseMeasurementModal={() => setMeasurementModalTrackId(null)}
                                        onAddMeasurementType={(type) =>
                                            setMeasurementTypesByTrack((previous) => ({
                                                ...previous,
                                                [track.id]: [
                                                    ...(previous[track.id] || []),
                                                    type,
                                                ],
                                            }))
                                        }
                                        onReorderMeasurementTypes={(types) =>
                                            setMeasurementTypesByTrack((previous) => ({
                                                ...previous,
                                                [track.id]: types,
                                            }))
                                        }
                                        onSaveMeasurement={(measurement, onSaved) =>
                                            saveMeasurement(track, measurement, onSaved)
                                        }
                                        onUpdateColor={(type, color) =>
                                            updateMeasurementColor(track, type, color)
                                        }
                                    />
                                )}
                            </SwipeToDismiss>
                        </View>
                        );
                    })
                )}
            </ScrollView>
            <OptionFab
                options={CHART_OPTIONS}
                onSelect={(option) => selectChart(option.key)}
                accessibilityLabel="Open chart options"
            />
        </View>
    );
}
