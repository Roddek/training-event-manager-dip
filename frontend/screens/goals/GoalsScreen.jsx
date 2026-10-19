import { Alert, ScrollView, View, Pressable, Text } from 'react-native';
import { Colors } from '@/shared/constants/theme';
import { formatDateYMD } from '@/shared/constants/date';
import { DropdownCard } from './components/DropdownCard';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { IconSymbol } from '@/shared/components/ui/icon-symbol';
import { FAB } from 'react-native-paper';
import { MODALS, useModals } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { AppButton } from '@/shared/components/ui/AppButton';
import { SwipeToDismiss } from '@/shared/components/ui/SwipeToDismiss';
import { useEffect, useState } from 'react';
import DropdownSelect from '@/shared/components/DropdownSelect';
// import ParallaxScrollView from '@/shared/components/parallax-scroll-view';
// import { ThemedView } from '@/components/themed-view';
// import { IconSymbol } from '@/shared/components/ui/icon-symbol';
// import { Fonts } from '@/shared/constants/theme';

import { style } from './style/styles.js';
import { GOAL_TYPES } from './constants/goalConstants';
import { makeLocalId } from './utils/goalUtils';

export default function GoalsScreen() {
    const { showModal } = useModals();
    const [goals, goalsLoading, goalsError, refreshGoals] = useApi(AXIOS_METHODS.GET, '/goal');
    const [goalsList, setGoalsList] = useState([]);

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
            Alert.alert('Missing goal type', 'Please select a goal type from the dropdown.');
            return;
        }

        // Basic per-type validation (backend also validates)
        const currentValueNum = goal?.currentValue === '' ? 0 : Number(goal?.currentValue ?? 0);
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

    const handleAddGoalCard = () => {
        setGoalsList((prev) => [
            ...prev,
            {
                _localId: makeLocalId(),
                name: '',
                type: '',
                params: {},
                currentValue: '',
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
            <ScrollView style={style.scrollView} contentContainerStyle={{ paddingBottom: 96 }}>
                {goalsList.map((goal, index) => (
                    <View key={goal?._localId ?? `${index}`} style={style.goalCardSpacing}>
                        <SwipeToDismiss
                            key={goal?._localId ?? `${index}`}
                            onDismiss={() =>
                                handleDeleteGoalCard({
                                    localId: goal?._localId,
                                    goalId: goal?.id,
                                })
                            }
                        >
                            <DropdownCard
                                headerRowComponent={
                                    <DropdownSelect
                                        initialItems={GOAL_TYPES}
                                        placeholder="Select goal type"
                                        value={goal?.name ?? ''}
                                        readOnly
                                        searchable={false}
                                        allowDelete={false}
                                        showColorDot={false}
                                        onSelect={(selected) => {
                                            if (!selected || typeof selected === 'string') {
                                                return;
                                            }
                                            setGoalsList((prev) =>
                                                prev.map((item, itemIndex) =>
                                                    itemIndex === index
                                                        ? {
                                                              ...item,
                                                              name: selected?.name ?? '',
                                                              type: selected?.type ?? '',
                                                              params: selected?.exerciseType
                                                                  ? {
                                                                        exerciseType:
                                                                            selected.exerciseType,
                                                                    }
                                                                  : {},
                                                          }
                                                        : item,
                                                ),
                                            );
                                        }}
                                    />
                                }
                            >
                                <View style={style.goalContainer}>
                                    {goal?.type !== 'BMI' && (
                                        <FieldWithLabel
                                            label="Target weight [kg]"
                                            containerStyle={style.goalField}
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
                                            label="Target body fat %"
                                            containerStyle={style.goalField}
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

                                    {(goal?.type === 'WEIGHT_LOSS' ||
                                        goal?.type === 'MUSCLE_GAIN') && (
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel="Open calendar"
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
                                            <Text style={style.targetDateText}>
                                                {goal?.targetDate
                                                    ? formatDateYMD(goal.targetDate)
                                                    : '—'}
                                            </Text>
                                        </Pressable>
                                    )}
                                </View>
                                <AppButton
                                    label="Save and calculate ETA"
                                    style={style.saveButton}
                                    onPress={() => handleSaveGoal(index)}
                                />
                                <Text style={style.etaText}>
                                    {goal?.eta?.message
                                        ? goal.eta.message
                                        : 'ETA algorithm coming soon...'}
                                </Text>
                            </DropdownCard>
                        </SwipeToDismiss>
                    </View>
                ))}
            </ScrollView>

            <FAB icon="plus" style={style.fab} color={Colors.white} onPress={handleAddGoalCard} />
        </View>
        // </ParallaxScrollView>
    );
}
