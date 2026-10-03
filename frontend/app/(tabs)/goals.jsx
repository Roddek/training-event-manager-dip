import { Alert, ScrollView, View, Pressable, Text, Dimensions } from 'react-native';
import { Colors } from '@/constants/theme';
import { formatDateYMD } from '@/constants/date';
import { DropdownCard } from '@/components/goals/DropdownCard';
import { FieldWithLabel } from '@/components/ui/FieldWithLabel';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { FAB } from 'react-native-paper';
import { MODALS, useModals } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { AppButton } from '@/components/ui/AppButton';
import { useEffect, useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import DropdownSelect from '@/components/DropdownSelect';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
// import ParallaxScrollView from '@/components/parallax-scroll-view';
// import { ThemedView } from '@/components/themed-view';
// import { IconSymbol } from '@/components/ui/icon-symbol';
// import { Fonts } from '@/constants/theme';

const style = {
    container: {
        padding: 0,
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        padding: 8,
        paddingTop: 40,
        flex: 1,
    },
    goalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
        alignItems: 'flex-end',
    },
    goalField: {
        width: '32%',
        minWidth: 0,
    },
    calendarButton: {
        width: '32%',
        minHeight: 40,
        borderRadius: 8,
        backgroundColor: Colors.unitBadgeBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingHorizontal: 6,
        marginBottom: 14,
        overflow: 'hidden',
    },
    calendarButtonPressed: {
        opacity: 0.85,
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        backgroundColor: Colors.buttonPrimary,
    },
    etaText: {
        color: Colors.otherText,
        fontSize: 12,
        paddingLeft: 8,
        marginBottom: 8,
    },
    targetDateText: {
        color: Colors.otherText,
        fontSize: 12,
        flexShrink: 1,
    },
    saveButton: {
        height: 26,
        marginHorizontal: 40,
        marginBottom: 8,
    },
    goalCardSpacing: {
        marginBottom: 12,
    },
};

const GOAL_TYPES = [
    {
        name: 'Fat loss',
        type: 'WEIGHT_LOSS',
        color: Colors.unitBadgeBg,
    },
    {
        name: 'BMI',
        type: 'BMI',
        color: Colors.unitBadgeBg,
    },
    {
        name: 'Muscle gain',
        type: 'MUSCLE_GAIN',
        color: Colors.unitBadgeBg,
    },
    {
        name: '1RM - Bench press',
        type: 'ONE_RM',
        exerciseType: 'BENCH_PRESS',
        color: Colors.unitBadgeBg,
    },
    {
        name: '1RM - Squat',
        type: 'ONE_RM',
        exerciseType: 'SQUAT',
        color: Colors.unitBadgeBg,
    },
    {
        name: '1RM - Deadlift',
        type: 'ONE_RM',
        exerciseType: 'DEADLIFT',
        color: Colors.unitBadgeBg,
    },
    {
        name: '1RM - Overhead press',
        type: 'ONE_RM',
        exerciseType: 'OVERHEAD_PRESS',
        color: Colors.unitBadgeBg,
    },
    {
        name: '1RM - Barbell row',
        type: 'ONE_RM',
        exerciseType: 'BARBELL_ROW',
        color: Colors.unitBadgeBg,
    },
];

function makeLocalId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function SwipeToDismiss({ children, onDismiss }) {
    const translateX = useSharedValue(0);
    const screenWidth = Dimensions.get('window').width;
    const dismissThreshold = Math.max(90, screenWidth * 0.25);

    const gesture = Gesture.Pan()
        .activeOffsetX([-15, 15])
        .failOffsetY([-15, 15])
        .onUpdate((e) => {
            translateX.value = e.translationX;
        })
        .onEnd((e) => {
            const shouldDismiss =
                Math.abs(translateX.value) > dismissThreshold || Math.abs(e.velocityX) > 900;

            if (!shouldDismiss) {
                translateX.value = withTiming(0, { duration: 180 });
                return;
            }

            const direction = translateX.value >= 0 ? 1 : -1;
            translateX.value = withTiming(
                direction * (screenWidth + 120),
                { duration: 200 },
                (finished) => {
                    if (finished) {
                        runOnJS(onDismiss)();
                    }
                },
            );
        });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: translateX.value }],
        };
    });

    return (
        <GestureDetector gesture={gesture}>
            <Animated.View style={animatedStyle}>{children}</Animated.View>
        </GestureDetector>
    );
}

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
                    <SwipeToDismiss
                        key={goal?._localId ?? `${index}`}
                        onDismiss={() =>
                            handleDeleteGoalCard({
                                localId: goal?._localId,
                                goalId: goal?.id,
                            })
                        }
                    >
                        <View style={style.goalCardSpacing}>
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
                        </View>
                    </SwipeToDismiss>
                ))}
            </ScrollView>

            <FAB icon="plus" style={style.fab} color={Colors.white} onPress={handleAddGoalCard} />
        </View>
        // </ParallaxScrollView>
    );
}
