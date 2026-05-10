import { ScrollView, View, Pressable, Text, Dimensions } from 'react-native';
import { Colors } from '@/constants/theme';
import { DropdownCard } from '@/components/goals/DropdownCard';
import { FieldWithLabel } from '@/components/ui/FieldWithLabel';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { FAB } from 'react-native-paper';
import { MODALS, useModals } from '@/hooks/useModal';
import { AXIOS_METHODS, doApiCall, useApi } from '@/hooks/useApi';
import { AppButton } from '@/components/ui/AppButton';
import { useEffect, useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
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
        gap: 8,
        alignItems: 'flex-end',
    },
    calendarButton: {
        minHeight: 40,
        borderRadius: 8,
        backgroundColor: Colors.unitBadgeBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 12,
        marginBottom: 14,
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
    },
    targetDateText: {
        color: Colors.otherText,
        fontSize: 12,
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

    console.log('goals api: ', { goalsLoading, goalsError });

    useEffect(() => {
        if (Array.isArray(goals)) {
            setGoalsList(
                goals.map((goal) => ({
                    ...goal,
                    _localId: goal?.id ?? makeLocalId(),
                })),
            );
        }
    }, [goals]);

    const handleOpenCalendarDialog = (goalIndex) => {
        showModal(MODALS.CALENDAR, {
            title: 'Select goal target date',
            onDateSelected: (dateString) => {
                setGoalsList((prev) =>
                    prev.map((goal, index) =>
                        index === goalIndex ? { ...goal, targetDate: dateString } : goal,
                    ),
                );
            },
        });
    };

    const handleAddGoal = (goalIndex) => {
        const goal = goalsList?.[goalIndex];
        if (!goal) {
            return;
        }

        doApiCall(
            AXIOS_METHODS.POST,
            '/goal',
            () => {
                refreshGoals();
            },
            (errorMessage) => {
                console.log('Failed to add goal: ', errorMessage);
            },
            {
                name: goal?.name ?? '',
                currentValue: goal?.currentValue === '' ? 0 : Number(goal?.currentValue ?? 0),
                targetValue: goal?.targetValue === '' ? 0 : Number(goal?.targetValue ?? 0),
                targetDate: goal?.targetDate ?? '',
            },
        );
    };

    const handleAddGoalCard = () => {
        setGoalsList((prev) => [
            ...prev,
            {
                _localId: makeLocalId(),
                name: '',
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
                                    <FieldWithLabel
                                        placeholder="Goal name"
                                        value={goal?.name ?? ''}
                                        containerStyle={{ marginBottom: 0 }}
                                        onChangeText={(text) =>
                                            setGoalsList((prev) =>
                                                prev.map((item, itemIndex) =>
                                                    itemIndex === index
                                                        ? { ...item, name: text }
                                                        : item,
                                                ),
                                            )
                                        }
                                    />
                                }
                            >
                                <FieldWithLabel
                                    placeholder="Current value"
                                    value={goal?.currentValue?.toString?.() ?? ''}
                                    keyboardType="numeric"
                                    onChangeText={(text) =>
                                        setGoalsList((prev) =>
                                            prev.map((item, itemIndex) =>
                                                itemIndex === index
                                                    ? { ...item, currentValue: text }
                                                    : item,
                                            ),
                                        )
                                    }
                                />
                                <View style={style.goalContainer}>
                                    <FieldWithLabel
                                        placeholder="Goal value"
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
                                            {goal?.targetDate ? goal.targetDate : '—'}
                                        </Text>
                                    </Pressable>
                                </View>
                                <AppButton
                                    label="Save and calculate ETA"
                                    style={style.saveButton}
                                    onPress={() => handleAddGoal(index)}
                                />
                                <Text style={style.etaText}>ETA algorithm coming soon...</Text>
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
