import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, PanResponder, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
    cancelAnimation,
    runOnJS,
    useAnimatedProps,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/shared/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const DELETE_DURATION = 3000;
const RING_RADIUS = 23;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const DEFAULT_BACKGROUND_INSET = 2;

export function SwipeToDismiss({
    children,
    onDismiss,
    disabled = false,
    borderRadius = 16,
    backgroundInsets = DEFAULT_BACKGROUND_INSET,
}) {
    const [cardWidth, setCardWidth] = useState(0);
    const [cardHeight, setCardHeight] = useState(0);
    const [isPending, setIsPending] = useState(false);
    const translateX = useSharedValue(0);
    const countdown = useSharedValue(1);
    const backgroundScaleY = useSharedValue(1);
    const swipeDirection = useSharedValue(1);
    const pendingDelete = useSharedValue(false);
    const pendingDeleteRef = useRef(false);
    const mountedRef = useRef(true);
    const screenWidth = Dimensions.get('window').width;
    const dismissThreshold = Math.max(90, screenWidth * 0.25);
    const insets =
        typeof backgroundInsets === 'number'
            ? {
                  bottom: backgroundInsets,
                  left: backgroundInsets,
                  right: backgroundInsets,
                  top: backgroundInsets,
              }
            : backgroundInsets;
    const backgroundWidth = Math.max(0, cardWidth - insets.left - insets.right);
    const backgroundHeight = Math.max(0, cardHeight - insets.top - insets.bottom);
    const backgroundBorderRadius = Math.max(0, borderRadius - 2);

    const finishDismiss = useCallback(() => {
        if (!mountedRef.current) {
            return;
        }

        setIsPending(false);
        onDismiss();
    }, [onDismiss]);

    const startPendingDelete = useCallback(
        (direction) => {
            pendingDelete.value = true;
            pendingDeleteRef.current = true;
            setIsPending(true);
            swipeDirection.value = direction;
            countdown.value = 1;
            backgroundScaleY.value = 1;
            translateX.value = withTiming(direction * (cardWidth + 32), { duration: 220 });
            countdown.value = withTiming(0, { duration: DELETE_DURATION }, (finished) => {
                if (finished) {
                    backgroundScaleY.value = withTiming(0, { duration: 220 }, (closed) => {
                        if (closed) {
                            runOnJS(finishDismiss)();
                        }
                    });
                }
            });
        },
        [
            backgroundScaleY,
            cardWidth,
            countdown,
            finishDismiss,
            pendingDelete,
            swipeDirection,
            translateX,
        ],
    );

    const revertDelete = () => {
        pendingDelete.value = false;
        pendingDeleteRef.current = false;
        cancelAnimation(countdown);
        cancelAnimation(translateX);
        countdown.value = withTiming(1, { duration: 160 });
        backgroundScaleY.value = withTiming(1, { duration: 160 });
        translateX.value = withTiming(0, { duration: 220 });
        setIsPending(false);
    };

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onMoveShouldSetPanResponder: (_, event) =>
                    !disabled &&
                    !pendingDeleteRef.current &&
                    Math.abs(event.dx) > Math.abs(event.dy),
                onPanResponderMove: (_, event) => {
                    translateX.value = event.dx;
                },
                onPanResponderRelease: (_, event) => {
                    if (pendingDeleteRef.current) {
                        return;
                    }

                    const shouldDismiss =
                        Math.abs(event.dx) > dismissThreshold || Math.abs(event.vx) > 0.9;

                    if (!shouldDismiss) {
                        translateX.value = withTiming(0, { duration: 180 });
                        return;
                    }

                    startPendingDelete(event.dx >= 0 ? 1 : -1);
                },
                onPanResponderTerminate: () => {
                    if (!pendingDeleteRef.current) {
                        translateX.value = withTiming(0, { duration: 180 });
                    }
                },
            }),
        [disabled, dismissThreshold, startPendingDelete, translateX],
    );

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const animatedRingProps = useAnimatedProps(() => ({
        strokeDashoffset: RING_CIRCUMFERENCE * (1 - countdown.value),
    }));

    const animatedBackgroundStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: backgroundScaleY.value }],
    }));

    useEffect(
        () => () => {
            mountedRef.current = false;
            cancelAnimation(countdown);
            cancelAnimation(backgroundScaleY);
            cancelAnimation(translateX);
        },
        [backgroundScaleY, countdown, translateX],
    );

    return (
        <View
            onLayout={({ nativeEvent }) => {
                setCardWidth(nativeEvent.layout.width);
                setCardHeight(nativeEvent.layout.height);
            }}
            style={{ position: 'relative' }}
        >
            <Animated.View
                style={[
                    {
                        alignItems: 'center',
                        backgroundColor: '#cb5a5a',
                        borderRadius: backgroundBorderRadius,
                        height: backgroundHeight,
                        justifyContent: 'center',
                        left: insets.left,
                        position: 'absolute',
                        top: insets.top,
                        width: backgroundWidth,
                    },
                    animatedBackgroundStyle,
                ]}
            >
                {isPending ? (
                    <>
                        <Text
                            style={{
                                color: Colors.white,
                                fontSize: 14,
                                fontWeight: '800',
                                marginBottom: 5,
                            }}
                        >
                            deleted
                        </Text>
                        <Pressable
                            accessibilityLabel="Revert deletion"
                            accessibilityRole="button"
                            onPress={revertDelete}
                            style={{ height: 54, width: 54 }}
                        >
                            <Svg height={54} width={54}>
                                <Circle
                                    cx="27"
                                    cy="27"
                                    fill="none"
                                    r={RING_RADIUS}
                                    stroke="rgba(255,255,255,0.35)"
                                    strokeWidth="4"
                                />
                                <AnimatedCircle
                                    animatedProps={animatedRingProps}
                                    cx="27"
                                    cy="27"
                                    fill="none"
                                    r={RING_RADIUS}
                                    rotation="-90"
                                    origin="27, 27"
                                    stroke={Colors.white}
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeLinecap="round"
                                    strokeWidth="4"
                                />
                            </Svg>
                            <Ionicons
                                color={Colors.white}
                                name="arrow-undo"
                                size={22}
                                style={{ left: 16, position: 'absolute', top: 16 }}
                            />
                        </Pressable>
                    </>
                ) : null}
            </Animated.View>
            <Animated.View {...panResponder.panHandlers} style={animatedCardStyle}>
                {children}
            </Animated.View>
        </View>
    );
}
