import { View, Text, Switch, ScrollView, StyleSheet, Platform } from 'react-native';
import { doApiCall, useApi } from '../../hooks/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import {
    METRIC_IMPERIAL_HEIGHT_CONVERSION,
    METRIC_IMPERIAL_WEIGHT_CONVERSION,
} from '../../constants/constants';
import { Colors } from '@/constants/theme';
import { FieldWithLabel } from '@/components/ui/FieldWithLabel';
import { AppButton } from '@/components/ui/AppButton';
import DropdownSelect from '@/components/DropdownSelect';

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
    metricRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.metricSwitchRowBg,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 18,
    },
    metricText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.title,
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
});

export default function ProfileScreen() {
    const [age, setAge] = useState(0);
    const [height, setHeight] = useState(0);
    const [weight, setWeight] = useState(0);
    const [experienceAge, setExperienceAge] = useState(0);
    const [currentBodyFatPct, setCurrentBodyFatPct] = useState(0);
    const [wristCm, setWristCm] = useState(0);
    const [ankleCm, setAnkleCm] = useState(0);
    const [activityLevel, setActivityLevel] = useState(0);
    const [isMetric, setIsMetric] = useState(true);

    const heightUnit = isMetric ? 'cm' : 'inch';
    const weightUnit = isMetric ? 'kg' : 'lb';
    const smallLengthUnit = isMetric ? 'cm' : 'inch';

    const switchThumbColor =
        Platform.OS === 'web'
            ? Colors.metricSwitchRowBg
            : isMetric
              ? Colors.buttonPrimary
              : Colors.metricSwitchRowBg;

    const [user] = useApi('GET', '/user');

    useEffect(() => {
        if (user) {
            setAge(user.age || 0);
            setHeight(user.height || 0);
            setWeight(user.weight || 0);
            setExperienceAge(user.experienceAge || 0);
            setCurrentBodyFatPct(user.currentBodyFatPct || 0);
            setWristCm(user.wristCm || 0);
            setAnkleCm(user.ankleCm || 0);
            setActivityLevel(user.activityLevel || 0);
        }
    }, [user]);

    const activityItems = [
        { name: 'Sedentary (less than 1 day/week)', value: 1.2 },
        { name: 'Lightly active (1-3 days/week)', value: 1.375 },
        { name: 'Moderately active (4-5 days/week)', value: 1.55 },
        { name: 'Very active (6-7 days/week)', value: 1.725 },
        { name: 'Extra active (twice daily)', value: 1.9 },
    ];

    const selectedActivityName =
        activityItems.find((item) => item.value === activityLevel)?.name ?? '';

    const onButtonPress = () => {
        const metricHeight = isMetric ? height : height * METRIC_IMPERIAL_HEIGHT_CONVERSION;
        const metricWeight = isMetric ? weight : weight * METRIC_IMPERIAL_WEIGHT_CONVERSION;
        const metricWristCm = isMetric ? wristCm : wristCm * METRIC_IMPERIAL_HEIGHT_CONVERSION;
        const metricAnkleCm = isMetric ? ankleCm : ankleCm * METRIC_IMPERIAL_HEIGHT_CONVERSION;

        doApiCall(
            'PATCH',
            '/user',
            (responseData) => {
                console.log(responseData);
            },
            (errorMessage) => {
                console.log(errorMessage);
            },
            {
                age: age,
                height: metricHeight,
                weight: metricWeight,
                experienceAge: experienceAge,
                currentBodyFatPct: currentBodyFatPct,
                wristCm: metricWristCm,
                ankleCm: metricAnkleCm,
                activityLevel: activityLevel,
                isMale: true,
            },
        );
    };

    const onIsMetricChange = () => {
        // If switching to metric, convert existing height and weight to metric
        if (isMetric === false) {
            setHeight(height ? Math.round(height * METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setWeight(weight ? Math.round(weight * METRIC_IMPERIAL_WEIGHT_CONVERSION) : 0);
            setWristCm(wristCm ? Math.round(wristCm * METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setAnkleCm(ankleCm ? Math.round(ankleCm * METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
        } else {
            // If switching to imperial, convert existing height and weight to imperial
            setHeight(height ? Math.round(height / METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setWeight(weight ? Math.round(weight / METRIC_IMPERIAL_WEIGHT_CONVERSION) : 0);
            setWristCm(wristCm ? Math.round(wristCm / METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setAnkleCm(ankleCm ? Math.round(ankleCm / METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
        }

        setIsMetric(!isMetric);
    };

    return (
        <SafeAreaView style={profileStyles.screen}>
            <ScrollView
                contentContainerStyle={profileStyles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={profileStyles.card}>
                    <Text style={profileStyles.title}>Your Profile</Text>
                    <View style={profileStyles.metricRow}>
                        <Text style={profileStyles.metricText}>
                            {isMetric ? 'Metric Units' : 'Imperial Units'}
                        </Text>
                        <Switch
                            trackColor={{
                                false: Colors.switchTrackOff,
                                true: Colors.switchTrackOn,
                            }}
                            thumbColor={switchThumbColor}
                            {...(Platform.OS === 'web'
                                ? { activeThumbColor: Colors.buttonPrimary }
                                : {})}
                            ios_backgroundColor={Colors.switchTrackOff}
                            onValueChange={onIsMetricChange}
                            value={isMetric}
                        />
                    </View>

                    <FieldWithLabel
                        label="Age"
                        value={age?.toString()}
                        onChangeText={(newValue) => setAge(parseInt(newValue, 10) || 0)}
                        placeholder="Years"
                        unitLabel="yrs"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Height"
                        value={height?.toString()}
                        onChangeText={(newValue) => setHeight(parseInt(newValue, 10) || 0)}
                        placeholder={isMetric ? 'Centimeters' : 'Inches'}
                        unitLabel={heightUnit}
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Weight"
                        value={weight?.toString()}
                        onChangeText={(newValue) => setWeight(parseInt(newValue, 10) || 0)}
                        placeholder={isMetric ? 'Kilograms' : 'Pounds'}
                        unitLabel={weightUnit}
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Experience Age"
                        value={experienceAge?.toString()}
                        onChangeText={(newValue) => setExperienceAge(parseInt(newValue, 10) || 0)}
                        placeholder="Years training"
                        unitLabel="yrs"
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Current Body Fat"
                        value={currentBodyFatPct?.toString()}
                        onChangeText={(newValue) => setCurrentBodyFatPct(parseFloat(newValue) || 0)}
                        placeholder="Percent"
                        unitLabel="%"
                        keyboardType="numeric"
                    />

                    <Text style={profileStyles.subtitle}>Activity level</Text>
                    <DropdownSelect
                        initialItems={activityItems}
                        placeholder="Select activity level"
                        value={selectedActivityName}
                        onSelect={(item) => setActivityLevel(item?.value ?? 0)}
                        readOnly={true}
                        searchable={false}
                        allowDelete={false}
                        showColorDot={false}
                    />

                    <FieldWithLabel
                        label="Wrist"
                        value={wristCm?.toString()}
                        onChangeText={(newValue) => setWristCm(parseFloat(newValue) || 0)}
                        placeholder={isMetric ? 'Centimeters' : 'Inches'}
                        unitLabel={smallLengthUnit}
                        keyboardType="numeric"
                    />

                    <FieldWithLabel
                        label="Ankle"
                        value={ankleCm?.toString()}
                        onChangeText={(newValue) => setAnkleCm(parseFloat(newValue) || 0)}
                        placeholder={isMetric ? 'Centimeters' : 'Inches'}
                        unitLabel={smallLengthUnit}
                        keyboardType="numeric"
                    />

                    <AppButton
                        label="Save Profile"
                        onPress={onButtonPress}
                        style={profileStyles.saveButton}
                        textStyle={profileStyles.saveButtonText}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
