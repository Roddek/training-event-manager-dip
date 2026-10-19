import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/shared/constants/theme';
import Entypo from '@expo/vector-icons/Entypo';

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.card,
        padding: 16,
        marginHorizontal: 16,
        borderRadius: 16,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    chevronContainer: {
        justifyContent: 'center',
        paddingLeft: 8,
    },
    chevronIconWrapper: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    expandingContainer: {
        overflow: 'hidden',
    },
    measureContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        opacity: 0,
        zIndex: -1,
    },
});

export function DropdownCard({ headerRowComponent, children, openHeight = 0 }) {
    const [isOpen, setIsOpen] = useState(false);
    const [measuredContentHeight, setMeasuredContentHeight] = useState(0);
    const openProgress = useSharedValue(0);

    const contentTopPadding = 12;
    const openExtraHeight = 8;

    const targetContentHeight = useMemo(() => {
        return openHeight > 0 ? openHeight : measuredContentHeight;
    }, [openHeight, measuredContentHeight]);

    const handleMeasureLayout = (e) => {
        const nextHeight = e?.nativeEvent?.layout?.height ?? 0;
        if (nextHeight > 0 && nextHeight !== measuredContentHeight) {
            setMeasuredContentHeight(nextHeight);
        }
    };

    const handlePress = () => {
        setIsOpen((prev) => {
            const next = !prev;
            cancelAnimation(openProgress);
            openProgress.value = withTiming(next ? 1 : 0, {
                duration: 220,
                easing: Easing.out(Easing.cubic),
            });
            return next;
        });
    };

    const chevronAnimatedStyle = useAnimatedStyle(() => {
        const degrees = interpolate(openProgress.value, [0, 1], [0, 180]);
        return {
            transform: [{ rotate: `${degrees}deg` }],
        };
    });

    const expandingAnimatedStyle = useAnimatedStyle(() => {
        const paddingTop = interpolate(openProgress.value, [0, 1], [0, contentTopPadding]);
        const height = interpolate(
            openProgress.value,
            [0, 1],
            [0, targetContentHeight + openExtraHeight],
        );
        const opacity = interpolate(openProgress.value, [0, 1], [0, 1]);

        return {
            height,
            paddingTop,
            opacity,
        };
    }, [targetContentHeight, contentTopPadding, openExtraHeight]);

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>{headerRowComponent}</View>
                <Pressable onPress={handlePress}>
                    <View style={styles.chevronContainer}>
                        <Animated.View style={[styles.chevronIconWrapper, chevronAnimatedStyle]}>
                            <Entypo name="chevron-down" size={20} color={Colors.textSecondary} />
                        </Animated.View>
                    </View>
                </Pressable>
            </View>

            <View style={styles.measureContainer} pointerEvents="none">
                <View onLayout={handleMeasureLayout}>{children}</View>
            </View>

            <Animated.View
                style={[styles.expandingContainer, expandingAnimatedStyle]}
                pointerEvents={isOpen ? 'auto' : 'none'}
            >
                {children}
            </Animated.View>
        </View>
    );
}
