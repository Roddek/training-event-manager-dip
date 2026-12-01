import { Alert, ScrollView, View, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/shared/constants/theme';
import { formatDateYMD } from '@/shared/constants/date';
// import { DropdownCard } from './components/DropdownCard';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { IconSymbol } from '@/shared/components/ui/icon-symbol';
import { MODALS, useModals } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { AppButton } from '@/shared/components/ui/AppButton';
// import { OptionFab } from '@/shared/components/ui/OptionFab';
// import { SwipeToDismiss } from '@/shared/components/ui/SwipeToDismiss';
import { useEffect, useState } from 'react';
// import ParallaxScrollView from '@/shared/components/parallax-scroll-view';
// import { ThemedView } from '@/components/themed-view';
// import { IconSymbol } from '@/shared/components/ui/icon-symbol';
// import { Fonts } from '@/shared/constants/theme';

import { style } from './style/styles.js';
import { GOAL_TYPES } from './constants/goalConstants';
// import { makeLocalId } from './utils/goalUtils';

/*
const GOAL_FAB_OPTIONS = GOAL_TYPES.map((goal, index) => ({
    ...goal,
    key: `${goal.type}-${goal.exerciseType || index}`,
    label: goal.name,
    icon: goal.type === 'WEIGHT_LOSS'
        ? 'trending-down'
        : goal.type === 'MUSCLE_GAIN'
            ? 'trending-up'
            : goal.type === 'BMI'
                ? 'body-outline'
                : 'barbell-outline',
}));
*/

const FIXED_GOAL_TYPES = GOAL_TYPES.filter(
    (goal) => goal.type === 'WEIGHT_LOSS' || goal.type === 'MUSCLE_GAIN',
);

const getEtaDate = (message) => {
    const match = typeof message === 'string'
        ? message.match(/\b\d{4}\.\s*\d{2}\.\s*\d{2}\./)
        : null;

    return match?.[0]?.replace(/\.\s*/g, '-').replace(/-$/, '') ?? null;
};

const formatMetric = (value) => {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    const numericValue = Number(value);
    return Number.isFinite(numericValue)
        ? numericValue.toFixed(1).replace(/\.0$/, '')
        : '—';
};

export default function GoalsScreen() {
    const { showModal } = useModals();
    const [goals, , goalsError, refreshGoals] = useApi(AXIOS_METHODS.GET, '/goal');
    // const [goals, goalsLoading, goalsError, refreshGoals] = useApi(AXIOS_METHODS.GET, '/goal');
    const [userRaw, , userError] = useApi(AXIOS_METHODS.GET, '/user');
    // const [goalsList, setGoalsList] = useState([]);
    const [goalsList, setGoalsList] = useState(() =>
        FIXED_GOAL_TYPES.map((goal) => ({
            _localId: goal.type,
            name: goal.name,
            type: goal.type,
            params: {},
            currentValue: '',
            targetValue: '',
            targetValue2: '',
            targetDate: '',
        })),
    );
    const profile = userRaw?.user ?? userRaw;
    const weight = Number(profile?.weight);
    const height = Number(profile?.height);
    const bmi = Number.isFinite(weight) && weight > 0 && Number.isFinite(height) && height > 0
        ? weight / ((height / 100) ** 2)
        : NaN;

    /*
    console.log('goals api: ', { goals, goalsLoading, goalsError });
    useEffect(() => {
        console.log('goals: ', goals);
        if (Array.isArray(goals)) {
            setGoalsList((prev) => {
                return goals.map((goal) => {
                    const existing = prev.find((item) => item?.id && item.id === goal.id);

                    return {
                        ...goal,
                        _localId: existing?._localId ?? goal?.id ?? makeLocalId(),
                        params: goal?.params ?? existing?.params ?? {},
                    };
                });
            });
        }
    }, [goals]);
    */

    useEffect(() => {
        if (Array.isArray(goals)) {
            setGoalsList((prev) =>
                FIXED_GOAL_TYPES.map((goalType) => {
                    const existing = prev.find((item) => item?.type === goalType.type);
                    const savedGoal = goals.find((item) => item?.type === goalType.type);

                    return {
                        ...existing,
                        ...(savedGoal ?? {}),
                        _localId: existing?._localId ?? goalType.type,
                        id: savedGoal?.id,
                        name: goalType.name,
                        type: goalType.type,
                        params: savedGoal?.params ?? existing?.params ?? {},
                        currentValue: savedGoal?.currentValue ?? existing?.currentValue ?? '',
                    };
                }),
            );
        }
    }, [goals]);

    const handleOpenCalendarDialog = (goalIndex) => {
        showModal(MODALS.CALENDAR, {
            title: 'Select goal target date',
            onDateSelected: (selectedDate) => {
                setGoalsList((prev) =>
                    prev.map((goal, index) =>
                        index === goalIndex ? { ...goal, targetDate: selectedDate } : goal,
                    ),
                );
            },
        });
    };

    const handleSaveGoal = (goalIndex) => {
        const goal = goalsList?.[goalIndex];
        if (!goal) {
            return;
        }

        if (!goal?.type || !goal?.name) {
            Alert.alert('Missing goal type', 'Please select a goal type.');
            return;
        }

        // Basic per-type validation (backend also validates)
        const hasCurrentValue =
            goal?.currentValue !== '' &&
            goal?.currentValue !== null &&
            goal?.currentValue !== undefined;
        const currentValueNum = Number(
            hasCurrentValue ? goal.currentValue : profile?.weight ?? 0,
        );
        const targetValueNum = goal?.targetValue === '' ? 0 : Number(goal?.targetValue ?? 0);
        const targetValue2Num = goal?.targetValue2 === '' ? 0 : Number(goal?.targetValue2 ?? 0);

        if (goal.type === 'WEIGHT_LOSS' || goal.type === 'MUSCLE_GAIN') {
            if (!goal?.targetDate) {
                Alert.alert('Missing target date', 'Please select a target date.');
                return;
            }
        }

        if (goal.type === 'WEIGHT_LOSS' || goal.type === 'MUSCLE_GAIN' || goal.type === 'ONE_RM') {
            if (!Number.isFinite(currentValueNum) || currentValueNum <= 0) {
                Alert.alert('Missing current value', 'Please enter a valid current value.');
                return;
            }
            if (!Number.isFinite(targetValueNum) || targetValueNum <= 0) {
                Alert.alert('Missing target value', 'Please enter a valid goal value.');
                return;
            }
        }

        if (goal.type === 'MUSCLE_GAIN') {
            if (!Number.isFinite(targetValue2Num) || targetValue2Num <= 0) {
                Alert.alert('Missing target value 2', 'Please enter a valid second target value.');
                return;
            }
        }

        if (goal.type === 'BMI') {
            if (!Number.isFinite(currentValueNum) || currentValueNum <= 0) {
                Alert.alert('Missing weight', 'Please enter your weight.');
                return;
            }
        }

        const payload = {
            name: goal?.name ?? '',
            type: goal?.type ?? '',
            currentValue: currentValueNum,
            targetValue: targetValueNum,
            targetValue2: targetValue2Num,
            targetDate: goal?.targetDate ?? '',
            params: goal?.params ?? {},
        };

        const isUpdate = Boolean(goal?.id);
        const method = isUpdate ? AXIOS_METHODS.PATCH : AXIOS_METHODS.POST;
        const uri = isUpdate ? `/goal/${goal.id}` : '/goal';

        // Keep the card open and show immediate feedback
        setGoalsList((prev) =>
            prev.map((item, index) =>
                index === goalIndex
                    ? {
                          ...item,
                          eta: { message: 'Calculating...' },
                      }
                    : item,
            ),
        );

        doApiCall(
            method,
            uri,
            (response) => {
                if (!isUpdate && response?.id) {
                    setGoalsList((prev) =>
                        prev.map((item, index) =>
                            index === goalIndex
                                ? {
                                      ...item,
                                      id: response.id,
                                  }
                                : item,
                        ),
                    );
                }
                refreshGoals();
            },
            (errorMessage) => {
                console.log('Failed to save goal: ', errorMessage);
                refreshGoals();
            },
            payload,
        );
    };

    /*
    const handleAddGoalCard = (selectedGoal) => {
        setGoalsList((prev) => [
            ...prev,
            {
                _localId: makeLocalId(),
                name: selectedGoal.name,
                type: selectedGoal.type,
                params: selectedGoal.exerciseType
                    ? { exerciseType: selectedGoal.exerciseType }
                    : {},
                currentValue: Number.isFinite(weight) && weight > 0 ? String(weight) : '',
                targetValue: '',
                targetDate: '',
            },
        ]);
    };

    const handleDeleteGoalCard = ({ localId, goalId }) => {
        if (!localId) {
            return;
        }

        setGoalsList((prev) => prev.filter((item) => item?._localId !== localId));

        if (!goalId) {
            return;
        }

        doApiCall(
            AXIOS_METHODS.DELETE,
            `/goal/${goalId}`,
            () => {
                refreshGoals();
            },
            (errorMessage) => {
                console.log('Failed to delete goal: ', errorMessage);
                refreshGoals();
            },
        );
    };
    */

    return (
        // <ParallaxScrollView
        //   headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
        //   headerImage={
        //     <IconSymbol
        //       size={310}
        //       color="#808080"
        //       name="chevron.left.forwardslash.chevron.right"
        //       style={styles.headerImage}
        //     />
        //   }>
        <View style={style.container}>
            <ScrollView
                style={style.scrollView}
                contentContainerStyle={style.contentContainer}
            >
                <View style={style.metricsRow}>
                    {[
                        { label: 'Weight', value: formatMetric(profile?.weight), unit: 'kg' },
                        { label: 'Body fat', value: formatMetric(profile?.currentBodyFatPct), unit: '%' },
                        { label: 'BMI', value: Number.isFinite(bmi) ? bmi.toFixed(1) : '—', unit: '' },
                    ].map((metric) => (
                        <View key={metric.label} style={style.metricCard}>
                            <Text style={style.metricLabel}>{metric.label}</Text>
                            <Text style={style.metricValue}>
                                {metric.value}{metric.unit ? ` ${metric.unit}` : ''}
                            </Text>
                        </View>
                    ))}
                </View>
                {userError ? (
                    <Text style={style.errorText}>Unable to load current profile metrics.</Text>
                ) : null}
                {goalsError ? (
                    <Text style={style.errorText}>Unable to load goals: {goalsError}</Text>
                ) : null}
                {/*
                {!goalsLoading && !goalsError && goalsList.length === 0 ? (
                    <View style={style.emptyState}>
                        <Text style={style.emptyTitle}>No goals yet</Text>
                        <Text style={style.emptyText}>
                            Add a goal to set a target and see how realistic your timeline is.
                        </Text>
                    </View>
                )}
                */}
                {goalsList.map((goal, index) => (
                    <View key={goal?._localId ?? `${index}`} style={style.goalCardSpacing}>
                        {/*
                        <DropdownCard
                            headerRowComponent={
                                <Text style={style.goalTitle}>{goal?.name || 'Goal'}</Text>
                            }
                        >
                            <View style={style.goalContainer}>
                        */}
                        {/*
                        <SwipeToDismiss
                            key={goal?._localId ?? `${index}`}
                            borderRadius={26}
                            backgroundInsets={0}
                            onDismiss={() =>
                                handleDeleteGoalCard({
                                    localId: goal?._localId,
                                    goalId: goal?.id,
                                })
                            }
                        >
                        */}
                            <View style={style.goalCard}>
                                <View style={style.goalHeader}>
                                    <View style={style.goalIcon}>
                                        <Ionicons
                                            color={Colors.buttonPrimary}
                                            name={
                                                goal?.type === 'WEIGHT_LOSS'
                                                    ? 'trending-down'
                                                    : goal?.type === 'MUSCLE_GAIN'
                                                      ? 'trending-up'
                                                      : goal?.type === 'BMI'
                                                        ? 'body-outline'
                                                        : 'barbell-outline'
                                            }
                                            size={22}
                                        />
                                    </View>
                                    <View style={style.goalHeaderText}>
                                        <Text style={style.goalTitle}>{goal?.name || 'Goal'}</Text>
                                        <Text style={style.calculatedText}>
                                            {goal?.dateOfCalculation
                                                ? `Calculated on ${formatDateYMD(goal.dateOfCalculation)}`
                                                : 'Not calculated yet'}
                                        </Text>
                                    </View>
                                    <View
                                        style={[
                                            style.statusBadge,
                                            {
                                                backgroundColor: goal?.eta?.isRealistic === true
                                                    ? '#dcfce7'
                                                    : goal?.eta?.isRealistic === false
                                                      ? '#fee2e2'
                                                      : '#f1f5f9',
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                style.statusText,
                                                {
                                                    color: goal?.eta?.isRealistic === true
                                                        ? '#166534'
                                                        : goal?.eta?.isRealistic === false
                                                          ? '#991b1b'
                                                          : Colors.subtitle,
                                                },
                                            ]}
                                        >
                                            {goal?.eta?.isRealistic === true
                                                ? 'Realistic'
                                                : goal?.eta?.isRealistic === false
                                                  ? 'Not realistic'
                                                  : 'Pending'}
                                        </Text>
                                    </View>
                                </View>
                                <View style={style.fieldsRow}>
                                    {goal?.type !== 'BMI' && (
                                        <FieldWithLabel
                                            label={
                                                goal?.type === 'MUSCLE_GAIN'
                                                    ? 'Weight [kg]'
                                                    : goal?.type === 'ONE_RM'
                                                      ? 'Target 1RM [kg]'
                                                      : 'Target weight [kg]'
                                            }
                                            containerStyle={style.goalField}
                                            inputStyle={style.goalInput}
                                            value={goal?.targetValue?.toString?.() ?? ''}
                                            keyboardType="numeric"
                                            onChangeText={(text) =>
                                                setGoalsList((prev) =>
                                                    prev.map((item, itemIndex) =>
                                                        itemIndex === index
                                                            ? { ...item, targetValue: text }
                                                            : item,
                                                    ),
                                                )
                                            }
                                        />
                                    )}
                                    {goal?.type === 'MUSCLE_GAIN' && (
                                        <FieldWithLabel
                                            label="Body fat [%]"
                                            containerStyle={style.goalField}
                                            inputStyle={style.goalInput}
                                            value={goal?.targetValue2?.toString?.() ?? ''}
                                            keyboardType="numeric"
                                            onChangeText={(text) =>
                                                setGoalsList((prev) =>
                                                    prev.map((item, itemIndex) =>
                                                        itemIndex === index
                                                            ? { ...item, targetValue2: text }
                                                            : item,
                                                    ),
                                                )
                                            }
                                        />
                                    )}

                                    {(goal?.type === 'WEIGHT_LOSS' || goal?.type === 'MUSCLE_GAIN') && (
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel={
                                                goal?.targetDate
                                                    ? `Target date ${formatDateYMD(goal.targetDate)}`
                                                    : 'Select target date'
                                            }
                                            onPress={() => handleOpenCalendarDialog(index)}
                                            style={({ pressed }) => [
                                                style.calendarButton,
                                                pressed && style.calendarButtonPressed,
                                            ]}
                                        >
                                            <IconSymbol
                                                name="calendar"
                                                size={20}
                                                color={Colors.title}
                                            />
                                            {/*
                                            <Text style={style.targetDateText}>
                                                {goal?.targetDate
                                                    ? formatDateYMD(goal.targetDate)
                                                    : 'Target date'}
                                            </Text>
                                            */}
                                        </Pressable>
                                    )}
                                </View>
                                <AppButton
                                    label="Save and calculate ETA"
                                    style={style.saveButton}
                                    onPress={() => handleSaveGoal(index)}
                                />
                                <View style={style.timeline}>
                                        {(() => {
                                            const etaDate = getEtaDate(goal?.eta?.message);
                                            const etaTime = etaDate ? new Date(etaDate).getTime() : NaN;
                                            const deadlineTime = new Date(goal.targetDate).getTime();
                                            const today = new Date();
                                            today.setUTCHours(0, 0, 0, 0);
                                            const todayTime = today.getTime();
                                            const hasEta =
                                                Boolean(etaDate) &&
                                                Number.isFinite(etaTime) &&
                                                Number.isFinite(deadlineTime);
                                            const progress = hasEta
                                                ? deadlineTime > todayTime
                                                    ? Math.min(
                                                          1,
                                                          Math.max(
                                                              0,
                                                              (etaTime - todayTime) /
                                                                  (deadlineTime - todayTime),
                                                          ),
                                                      )
                                                    : 1
                                                : 0;

                                            return (
                                                <>
                                                    <View style={style.timelineTrack}>
                                                        {hasEta ? (
                                                            <View
                                                                style={[
                                                                    style.timelineProgress,
                                                                    { width: `${progress * 100}%` },
                                                                ]}
                                                            />
                                                        ) : null}
                                                        {/*
                                                        <View
                                                            style={[
                                                                style.timelineMarker,
                                                                !hasEta && style.timelineMarkerPending,
                                                                { left: `${progress * 100}%` },
                                                            ]}
                                                        />
                                                        */}
                                                        {hasEta ? (
                                                            <View
                                                                style={[
                                                                    style.timelineMarker,
                                                                    { left: `${progress * 100}%` },
                                                                ]}
                                                            />
                                                        ) : null}
                                                    </View>
                                                    <View style={style.timelineLabels}>
                                                        <Text style={style.timelineLabel}>Today</Text>
                                                        <Text
                                                            style={[
                                                                style.timelineEta,
                                                                !hasEta && style.timelineEtaPending,
                                                            ]}
                                                        >
                                                            {etaDate
                                                                ? `ETA ${formatDateYMD(etaDate)}`
                                                                : 'ETA pending'}
                                                        </Text>
                                                        <Text style={style.timelineLabel}>Deadline</Text>
                                                    </View>
                                                </>
                                            );
                                        })()}
                                </View>
                                <Text style={style.etaText}>
                                    {goal?.eta?.message || 'Save your goal to calculate its ETA.'}
                                </Text>
                            </View>
                        {/*
                        </SwipeToDismiss>
                        */}
                        {/*
                            </View>
                        </DropdownCard>
                        */}
                    </View>
                ))}
            </ScrollView>

            {/*
            <OptionFab
                options={GOAL_FAB_OPTIONS}
                onSelect={handleAddGoalCard}
                accessibilityLabel="Open goal options"
            />
            */}
        </View>
        // </ParallaxScrollView>
    );
}
