import { NativeModules, Platform } from 'react-native';

// Expo Router can load charts during static rendering without running expo-entry.js.
if (!Platform.constants?.reactNativeVersion) {
    Object.defineProperty(Platform, 'constants', {
        configurable: true,
        value: {
            reactNativeVersion: NativeModules.PlatformConstants?.reactNativeVersion ?? {
                major: 0,
                minor: 81,
                patch: 5,
            },
        },
    });
}

const { BarChart, LineChart, PieChart } = require('react-native-gifted-charts');

export { BarChart, LineChart, PieChart };
