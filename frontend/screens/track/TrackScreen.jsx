import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { Colors } from '@/shared/constants/theme';
import { SwipeToDismiss } from '@/shared/components/ui/SwipeToDismiss';
import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '@/shared/utils/gompertz';
import { TrackChart } from './components/TrackChart';
import { CHART_OPTIONS } from './constants/trackConstants';
import { getDateKey } from './utils/trackUtils';
import { styles } from './style/styles.js';

export default function TrackScreen() {
    const [eventsRaw] = useApi(AXIOS_METHODS.GET, '/event');
    const [tracksRaw, tracksLoading, , refreshTracks] = useApi(AXIOS_METHODS.GET, '/track');
    const [userRaw, , userRequestError] = useApi(AXIOS_METHODS.GET, '/user');
    const [tracks, setTracks] = useState([]);
    const [userProfile, setUserProfile] = useState(null);
    const [muscleError, setMuscleError] = useState(null);
    const [muscleMonths, setMuscleMonths] = useState(12);
    const [isFabOpen, setIsFabOpen] = useState(false);
    const [isLineChartTouching, setIsLineChartTouching] = useState(false);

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
                    tracks.map((track) => (
                        <View key={track.id} style={styles.chartSpacing}>
                            <SwipeToDismiss
                                borderRadius={20}
                                disabled={isLineChartTouching}
                                onDismiss={() => deleteTrack(track.id)}
                            >
                                <TrackChart
                                    chart={track.chartType}
                                    trackedEvents={trackedEvents}
                                    muscleData={muscleChart.data}
                                    muscleError={muscleError || muscleChart.error}
                                    muscleMonths={muscleMonths}
                                    onMuscleMonthsChange={setMuscleMonths}
                                    onLineChartTouchStart={() => setIsLineChartTouching(true)}
                                    onLineChartTouchEnd={() => setIsLineChartTouching(false)}
                                />
                            </SwipeToDismiss>
                        </View>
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
