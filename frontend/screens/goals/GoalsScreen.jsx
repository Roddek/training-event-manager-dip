import { Text, View } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { MODALS, useModals } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { useEffect, useState } from 'react';
import { GoalCard } from './components/GoalCard';
import { style } from './style/styles.js';
import { GOAL_TYPES } from './constants/goalConstants';

const FIXED_GOAL_TYPES = GOAL_TYPES.filter(
    (goal) => goal.type === 'WEIGHT_LOSS' || goal.type === 'MUSCLE_GAIN',
);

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
    const [snackbarMessage, setSnackbarMessage] = useState(null);
    const [goals, , goalsError, refreshGoals] = useApi(AXIOS_METHODS.GET, '/goal');
    const [userRaw, , userError] = useApi(AXIOS_METHODS.GET, '/user');
    const [goalsList, setGoalsList] = useState(() =>
        FIXED_GOAL_TYPES.map((goal) => ({
            _localId: goal.type,
            type: goal.type,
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
                        type: goalType.type,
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

    const handleGoalChange = (goalIndex, changes) => {
        setGoalsList((prev) =>
            prev.map((goal, index) =>
                index === goalIndex ? { ...goal, ...changes } : goal,
            ),
        );
    };

    const handleSaveGoal = (goalIndex) => {
        const goal = goalsList?.[goalIndex];
        if (!goal) {
            return;
        }

        if (!goal?.type) {
            setSnackbarMessage('Please select a goal type.');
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
                setSnackbarMessage('Please select a target date.');
                return;
            }
        }

        if (goal.type === 'WEIGHT_LOSS' || goal.type === 'MUSCLE_GAIN' || goal.type === 'ONE_RM') {
            if (!Number.isFinite(currentValueNum) || currentValueNum <= 0) {
                setSnackbarMessage('Please enter a valid current value.');
                return;
            }
            if (!Number.isFinite(targetValueNum) || targetValueNum <= 0) {
                setSnackbarMessage('Please enter a valid goal value.');
                return;
            }
        }

        if (goal.type === 'MUSCLE_GAIN') {
            if (!(Number(profile?.wrist) > 0) || !(Number(profile?.ankle) > 0)) {
                setSnackbarMessage('Please add wrist and ankle measurements on the Profile screen.');
                return;
            }
            if (!Number.isFinite(targetValue2Num) || targetValue2Num <= 0) {
                setSnackbarMessage('Please enter a valid second target value.');
                return;
            }
        }

        if (goal.type === 'BMI') {
            if (!Number.isFinite(currentValueNum) || currentValueNum <= 0) {
                setSnackbarMessage('Please enter your weight.');
                return;
            }
        }

        const payload = {
            type: goal?.type ?? '',
            currentValue: currentValueNum,
            targetValue: targetValueNum,
            targetValue2: targetValue2Num,
            targetDate: goal?.targetDate ?? '',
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
                          message: 'Calculating...',
                          isRealistic: null,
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

    return (
        <View style={style.container}>
            <View style={style.contentContainer}>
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
{goalsList.map((goal, index) => (
    <GoalCard
        key={goal?._localId ?? `${index}`}
        goal={goal}
        onChange={(changes) => handleGoalChange(index, changes)}
        onSave={() => handleSaveGoal(index)}
        onSelectDate={() => handleOpenCalendarDialog(index)}
    />
))}
            </View>
            <Snackbar
                visible={Boolean(snackbarMessage)}
                onDismiss={() => setSnackbarMessage(null)}
                duration={4000}
                wrapperStyle={style.snackbarWrapper}
                style={style.snackbarError}
            >
                {snackbarMessage}
            </Snackbar>
        </View>
    );
}
