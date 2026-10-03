import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Platform,
    Pressable,
    Animated,
} from 'react-native';
import { doApiCall, useApi } from '../../hooks/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import { Colors } from '@/constants/theme';
import { FieldWithLabel } from '@/components/ui/FieldWithLabel';
import { AppButton } from '@/components/ui/AppButton';
import DropdownSelect from '@/components/DropdownSelect';
import { IconSymbol } from '@/components/ui/icon-symbol';

const profileStyles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        backgroundColor: Colors.card,
        borderRadius: 20,
        padding: 20,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.title,
        marginBottom: 6,
    },
    saveButton: {
        marginTop: 10,
        height: 48,
        borderRadius: 12,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '700',
    },
    snackbar: {
        position: 'absolute',
        bottom: 16,
        left: 20,
        right: 20,
        padding: 14,
        borderRadius: 8,
        backgroundColor: Colors.title,
        zIndex: 10,
        elevation: 8,
        overflow: 'hidden',
    },
    snackbarContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 42,
    },
    snackbarIcon: {
        marginRight: 10,
    },
    snackbarText: {
        color: Colors.white,
    },
    snackbarClose: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 5,
        padding: 8,
        justifyContent: 'center',
    },
    snackbarCloseText: {
        color: Colors.white,
        fontWeight: '700',
    },
    snackbarProgressTrack: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
    },
    snackbarProgress: {
        height: 3,
        backgroundColor: Colors.white,
    },
});

export default function ProfileScreen() {
    const [age, setAge] = useState(0);
    const [height, setHeight] = useState(0);
    const [weight, setWeight] = useState(0);
    const [experienceLevel, setExperienceLevel] = useState(0);
    const [currentBodyFatPct, setCurrentBodyFatPct] = useState(0);
    const [wrist, setWrist] = useState(0);
    const [ankle, setAnkle] = useState(0);
    const [activityLevel, setActivityLevel] = useState(0);
    const [savedProfile, setSavedProfile] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [webSnackbar, setWebSnackbar] = useState(null);
    const snackbarTimeout = useRef(null);
    const snackbarProgress = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (!webSnackbar) {
            return undefined;
        }

        snackbarProgress.setValue(1);
        const animation = Animated.timing(snackbarProgress, {
            toValue: 0,
            duration: 4000,
            useNativeDriver: false,
        });
        animation.start();

        return () => animation.stop();
    }, [snackbarProgress, webSnackbar]);

    useEffect(() => {
        return () => {
            if (snackbarTimeout.current) {
                clearTimeout(snackbarTimeout.current);
            }
        };
    }, []);

    const showSnackbar = (message, isSuccess) => {
        const icon = isSuccess ? '✓' : '!';
        const backgroundColor = isSuccess ? '#15803d' : '#b91c1c';

        if (Platform.OS !== 'web') {
            const { Snackbar } = require('react-native-snackbar');
            Snackbar.show({
                text: `${icon} ${message}`,
                duration: Snackbar.LENGTH_LONG,
                backgroundColor,
                textColor: Colors.white,
            });
            return;
        }

        if (snackbarTimeout.current) {
            clearTimeout(snackbarTimeout.current);
        }
        setWebSnackbar({ message, isSuccess, id: Date.now() });
        snackbarTimeout.current = setTimeout(() => {
            setWebSnackbar(null);
            snackbarTimeout.current = null;
        }, 4000);
    };

    const [user] = useApi('GET', '/user');

    useEffect(() => {
        if (user) {
            const profile = {
                age: user.age || 0,
                height: user.height || 0,
                weight: user.weight || 0,
                experienceAge: user.experienceAge || 0,
                currentBodyFatPct: user.currentBodyFatPct || 0,
                wrist: user.wrist || 0,
                ankle: user.ankle || 0,
                activityLevel: user.activityLevel || 0,
            };

            setAge(profile.age);
            setHeight(profile.height);
            setWeight(profile.weight);
            setExperienceLevel(profile.experienceAge);
            setCurrentBodyFatPct(profile.currentBodyFatPct);
            setWrist(profile.wrist);
            setAnkle(profile.ankle);
            setActivityLevel(profile.activityLevel);
            setSavedProfile(profile);
        }
    }, [user]);

    const currentProfile = {
        age,
        height,
        weight,
        experienceLevel: experienceLevel,
        currentBodyFatPct,
        wrist,
        ankle,
        activityLevel,
    };
    const hasChanges =
        savedProfile !== null &&
        JSON.stringify(currentProfile) !== JSON.stringify(savedProfile);

    const activityLevels = [
        { name: 'Sedentary (less than 1 day/week)', value: 1.2 },
        { name: 'Lightly active (1-3 days/week)', value: 1.375 },
        { name: 'Moderately active (4-5 days/week)', value: 1.55 },
        { name: 'Very active (6-7 days/week)', value: 1.725 },
        { name: 'Extra active (twice daily)', value: 1.9 },
    ];

    const experienceLevels = [
        { name: 'Beginner', value: 1 },
        { name: 'Intermediate', value: 2 },
        { name: 'Advanced', value: 3},
        { name: 'Elite/Pro', value: 4 },
    ];

    const selectedExperienceName =
        experienceLevels.find((item) => item.value === experienceLevel)?.name ?? '';

    const selectedActivityName =
        activityLevels.find((item) => item.value === activityLevel)?.name ?? '';

    const onButtonPress = () => {
        setIsSaving(true);
        doApiCall(
            'PATCH',
            '/user',
            (responseData) => {
                console.log(responseData);
                setSavedProfile(currentProfile);
                setIsSaving(false);
                showSnackbar('Profile saved successfully.', true);
            },
            (errorMessage) => {
                console.log(errorMessage);
                setIsSaving(false);
                showSnackbar(errorMessage || 'Profile could not be saved.', false);
            },
            {
                age: age,
                height: height,
                weight: weight,
                experienceLevel: experienceLevel,
                currentBodyFatPct: currentBodyFatPct,
                wrist: wrist,
                ankle: ankle,
                activityLevel: activityLevel,
                isMale: true,
            },
        );
    };

    return (
        <SafeAreaView style={profileStyles.screen}>
            {webSnackbar && (
                <View
                    style={[
                        profileStyles.snackbar,
                        { backgroundColor: webSnackbar.isSuccess ? '#15803d' : '#b91c1c' },
                    ]}
                    accessibilityRole="alert"
                >
                    <View style={profileStyles.snackbarContent}>
                        <IconSymbol
                            name={webSnackbar.isSuccess ? 'check-circle' : 'error'}
                            size={22}
                            color={Colors.white}
                            style={profileStyles.snackbarIcon}
                        />
                        <Text style={profileStyles.snackbarText}>{webSnackbar.message}</Text>
                    </View>
                    <Pressable
                        style={profileStyles.snackbarClose}
                        onPress={() => setWebSnackbar(null)}
                        accessibilityRole="button"
                        accessibilityLabel="Dismiss notification"
                    >
                        <Text style={profileStyles.snackbarCloseText}>OK</Text>
                    </Pressable>
                    <View style={profileStyles.snackbarProgressTrack}>
                        <Animated.View
                            style={[
                                profileStyles.snackbarProgress,
                                {
                                    width: snackbarProgress.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0%', '100%'],
                                    }),
                                },
                            ]}
                        />
                    </View>
                </View>
            )}
            <ScrollView
                contentContainerStyle={profileStyles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={profileStyles.card}>
                    <Text style={profileStyles.title}>Your Profile</Text>
                    <FieldWithLabel
                        label="Age"
                        value={age?.toString()}
                        onChangeText={(newValue) => setAge(parseInt(newValue, 10) || 0)}
                        placeholder="Years"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Height"
                        value={height?.toString()}
                        onChangeText={(newValue) => setHeight(parseInt(newValue, 10) || 0)}
                        placeholder="Enter height"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Weight"
                        value={weight?.toString()}
                        onChangeText={(newValue) => setWeight(parseInt(newValue, 10) || 0)}
                        placeholder="Enter weight"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Experience Age"
                        value={experienceLevel?.toString()}
                        onChangeText={(newValue) => setExperienceLevel(parseInt(newValue, 10) || 0)}
                        placeholder="Years training"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Current Body Fat"
                        value={currentBodyFatPct?.toString()}
                        onChangeText={(newValue) => setCurrentBodyFatPct(parseFloat(newValue) || 0)}
                        placeholder="Percent"
                        keyboardType="numeric"
                    />

                    <Text style={profileStyles.subtitle}>Activity level</Text>
                    <DropdownSelect
                        initialItems={activityLevels}
                        placeholder="Select activity level"
                        value={selectedActivityName}
                        onSelect={(item) => setActivityLevel(item?.value ?? 0)}
                        readOnly={true}
                        searchable={false}
                        allowDelete={false}
                        showColorDot={false}
                    />
                    <Text style={profileStyles.subtitle}>Experience level</Text>
                    <DropdownSelect
                        initialItems={experienceLevels}
                        placeholder="Select experience level"
                        value={selectedExperienceName}
                        onSelect={(item) => setExperienceLevel(item?.value ?? 0)}
                        readOnly={true}
                        searchable={false}
                        allowDelete={false}
                        showColorDot={false}
                    />

                    <FieldWithLabel
                        label="Wrist"
                        value={wrist?.toString()}
                        onChangeText={(newValue) => setWrist(parseFloat(newValue) || 0)}
                        placeholder="Enter wrist measurement"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Ankle"
                        value={ankle?.toString()}
                        onChangeText={(newValue) => setAnkle(parseFloat(newValue) || 0)}
                        placeholder="Enter ankle measurement"
                        keyboardType="numeric"
                    />

                    <AppButton
                        label="Save Profile"
                        onPress={onButtonPress}
                        disabled={!hasChanges || isSaving}
                        style={profileStyles.saveButton}
                        textStyle={profileStyles.saveButtonText}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
