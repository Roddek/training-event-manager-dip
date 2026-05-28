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
    subtitle: {
        fontSize: 14,
        color: Colors.subtitle,
        marginBottom: 18,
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
    const [isMetric, setIsMetric] = useState(true);

    const heightUnit = isMetric ? 'cm' : 'inch';
    const weightUnit = isMetric ? 'kg' : 'lb';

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
        }
    }, [user]);

    const onButtonPress = () => {
        const metricHeight = isMetric ? height : height * METRIC_IMPERIAL_HEIGHT_CONVERSION;
        const metricWeight = isMetric ? weight : weight * METRIC_IMPERIAL_WEIGHT_CONVERSION;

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
            },
        );
    };

    const onIsMetricChange = () => {
        // If switching to metric, convert existing height and weight to metric
        if (isMetric === false) {
            setHeight(height ? Math.round(height * METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setWeight(weight ? Math.round(weight * METRIC_IMPERIAL_WEIGHT_CONVERSION) : 0);
        } else {
            // If switching to imperial, convert existing height and weight to imperial
            setHeight(height ? Math.round(height / METRIC_IMPERIAL_HEIGHT_CONVERSION) : 0);
            setWeight(weight ? Math.round(weight / METRIC_IMPERIAL_WEIGHT_CONVERSION) : 0);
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
                    <Text style={profileStyles.subtitle}>
                        Set your body metrics and training experience.
                    </Text>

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
