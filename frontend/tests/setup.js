jest.mock('react-native-reanimated', () => {
    const React = require('react');
    const { View } = require('react-native');

    return {
        __esModule: true,
        default: { View, createAnimatedComponent: (Component) => Component },
        View,
        LinearTransition: undefined,
        useSharedValue: (value) => ({ value }),
        useAnimatedStyle: () => ({}),
        useAnimatedProps: () => ({}),
        withTiming: (value) => value,
        withSpring: (value) => value,
        runOnJS: (callback) => callback,
        createAnimatedComponent: (Component) => Component,
        FadeIn: undefined,
        FadeOut: undefined,
        Easing: {},
    };
});

jest.mock('reanimated-color-picker', () => {
    const React = require('react');
    const { Text, TextInput, View } = require('react-native');

    function ColorPicker({ children, onCompleteJS }) {
        return (
            <View>
                {children}
                <Text testID="color-picker" onPress={() => onCompleteJS?.({ hex: '#336699' })}>
                    Color picker
                </Text>
            </View>
        );
    }

    return {
        __esModule: true,
        default: ColorPicker,
        HueSlider: View,
        OpacitySlider: View,
        Panel1: View,
        PreviewText: TextInput,
    };
});
