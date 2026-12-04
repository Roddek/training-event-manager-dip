import { View, Text, ScrollView, Platform, Pressable, Animated } from 'react-native';
import { doApiCall, useApi } from '@/hooks/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import { Colors } from '@/shared/constants/theme';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { AppButton } from '@/shared/components/ui/AppButton';
import DropdownSelect from '@/shared/components/DropdownSelect';
import { IconSymbol } from '@/shared/components/ui/icon-symbol';

import { profileStyles } from './style/styles.js';

export default function ProfileScreen() {
    const [age, setAge] = useState(0);
    const [height, setHeight] = useState('0');
    const [weight, setWeight] = useState('0');
    const [experienceLevel, setExperienceLevel] = useState(0);
    const [currentBodyFatPct, setCurrentBodyFatPct] = useState('0');
    const [wrist, setWrist] = useState('0');
    const [ankle, setAnkle] = useState('0');
    const [activityLevel, setActivityLevel] = useState(0);
    const [dailyCalorieIntake, setDailyCalorieIntake] = useState('0');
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
                height: String(user.height ?? 0),
                weight: String(user.weight ?? 0),
                experienceLevel: user.experienceLevel || 0,
                currentBodyFatPct: String(user.currentBodyFatPct ?? 0),
                wrist: String(user.wrist ?? 0),
                ankle: String(user.ankle ?? 0),
                activityLevel: user.activityLevel || 0,
                dailyCalorieIntake: String(user.dailyCalorieIntake ?? 0),
            };

            setAge(profile.age);
            setHeight(profile.height);
            setWeight(profile.weight);
            setExperienceLevel(profile.experienceLevel);
            setCurrentBodyFatPct(profile.currentBodyFatPct);
            setWrist(profile.wrist);
            setAnkle(profile.ankle);
            setActivityLevel(profile.activityLevel);
            setDailyCalorieIntake(profile.dailyCalorieIntake);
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
        dailyCalorieIntake,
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
                height: Number(height) || 0,
                weight: Number(weight) || 0,
                experienceLevel: experienceLevel,
                currentBodyFatPct: Number(currentBodyFatPct) || 0,
                wrist: Number(wrist) || 0,
                ankle: Number(ankle) || 0,
                activityLevel: activityLevel,
                dailyCalorieIntake: Number(dailyCalorieIntake) || 0,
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
                        value={height}
                        onChangeText={setHeight}
                        placeholder="Enter height"
                        keyboardType="decimal-pad"
                    />

                    <FieldWithLabel
                        label="Weight"
                        value={weight}
                        onChangeText={setWeight}
                        placeholder="Enter weight"
                        keyboardType="decimal-pad"
                    />

                    <FieldWithLabel
                        label="Current Body Fat"
                        value={currentBodyFatPct}
                        onChangeText={setCurrentBodyFatPct}
                        placeholder="Percent"
                        keyboardType="decimal-pad"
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
                    <FieldWithLabel
                        label="Daily calorie intake"
                        value={dailyCalorieIntake}
                        onChangeText={setDailyCalorieIntake}
                        placeholder="Calories per day"
                        keyboardType="decimal-pad"
                        unitLabel="kcal"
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
                        value={wrist}
                        onChangeText={setWrist}
                        placeholder="Enter wrist measurement"
                        keyboardType="decimal-pad"
                    />

                    <FieldWithLabel
                        label="Ankle"
                        value={ankle}
                        onChangeText={setAnkle}
                        placeholder="Enter ankle measurement"
                        keyboardType="decimal-pad"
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
