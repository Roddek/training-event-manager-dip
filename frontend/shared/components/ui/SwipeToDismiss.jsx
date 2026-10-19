import { Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

export function SwipeToDismiss({ children, onDismiss, disabled = false }) {
    const translateX = useSharedValue(0);
    const screenWidth = Dimensions.get('window').width;
    const dismissThreshold = Math.max(90, screenWidth * 0.25);

    const gesture = Gesture.Pan()
        .enabled(!disabled)
        .activeOffsetX([-15, 15])
        .failOffsetY([-15, 15])
        .onUpdate((event) => {
            translateX.value = event.translationX;
        })
        .onEnd((event) => {
            const shouldDismiss =
                Math.abs(translateX.value) > dismissThreshold || Math.abs(event.velocityX) > 900;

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

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <GestureDetector gesture={gesture}>
            <Animated.View style={animatedStyle}>{children}</Animated.View>
        </GestureDetector>
    );
}
