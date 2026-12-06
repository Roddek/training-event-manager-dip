import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ModalContextProvider } from '@/hooks/useModal';
import { Colors } from '@/shared/constants/theme';

const paperTheme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: Colors.buttonPrimary,
        onPrimary: Colors.white,
        surface: Colors.white,
        onSurface: Colors.title,
        outline: Colors.inputBorder,
    },
};

export const unstable_settings = {
    anchor: '(tabs)',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                <PaperProvider theme={paperTheme}>
                    <ModalContextProvider>
                        <Stack>
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            <Stack.Screen
                                name="modal"
                                options={{ presentation: 'modal', title: 'Modal' }}
                            />
                        </Stack>
                        <StatusBar style="auto" />
                    </ModalContextProvider>
                </PaperProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}
