import { NativeModules, Platform } from 'react-native';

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

require('expo-router/entry');
