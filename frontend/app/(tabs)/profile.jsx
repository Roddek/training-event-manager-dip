import { View, Text, TextInput, Switch, Pressable, ScrollView } from 'react-native';
import { doApiCall, useApi } from '../../hooks/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { METRIC_IMPERIAL_HEIGHT_CONVERSION, METRIC_IMPERIAL_WEIGHT_CONVERSION } from '../../constants/constants';
import styles from '@/constants/styles';
import { Colors } from '@/constants/theme';

export default function ProfileScreen() {
  const [age, setAge] = useState(0);
  const [height, setHeight] = useState(0);
  const [weight, setWeight] = useState(0);
  const [experienceAge, setExperienceAge] = useState(0);
  const [isMetric, setIsMetric] = useState(true);

  const heightUnit = isMetric ? 'cm' : 'inch';
  const weightUnit = isMetric ? 'kg' : 'lb';

  const [user, setUser] = useApi('GET', '/user');

  useEffect(() => {
    if(user) {
      setAge(user.age || 0);
      setHeight(user.height || 0);
      setWeight(user.weight || 0);
      setExperienceAge(user.experienceAge || 0);
    }
  }, [user]);

  const onButtonPress = () => {
      const metricHeight = isMetric ? height : height * METRIC_IMPERIAL_HEIGHT_CONVERSION;
      const metricWeight = isMetric ? weight : weight * METRIC_IMPERIAL_WEIGHT_CONVERSION;
      
      doApiCall('PATCH', 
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
        }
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
    <SafeAreaView style={styles.profile.screen}>
      <ScrollView contentContainerStyle={styles.profile.content} keyboardShouldPersistTaps="handled">
        <View style={styles.profile.card}>
          <Text style={styles.profile.title}>Your Profile</Text>
          <Text style={styles.profile.subtitle}>Set your body metrics and training experience.</Text>

          <View style={styles.profile.metricRow}>
            <Text style={styles.profile.metricText}>{isMetric ? 'Metric Units' : 'Imperial Units'}</Text>
            <Switch
              trackColor={{ false: Colors.switchTrackOff, true: Colors.switchTrackOn }}
              thumbColor={isMetric ? Colors.buttonPrimary : Colors.metricRowBg}
              ios_backgroundColor={Colors.switchTrackOff}
              onValueChange={onIsMetricChange}
              value={isMetric}
            />
          </View>

          <View style={styles.form.field}>
            <Text style={styles.form.fieldLabel}>Age</Text>
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={(newValue) => setAge(parseInt(newValue) || 0)}
                value={age?.toString()}
                placeholder="Years"
                keyboardType="numeric"
              />
              <View style={styles.form.unitBadge}>
                <Text style={styles.form.unitBadgeText}>yrs</Text>
              </View>
            </View>
          </View>

          <View style={styles.form.field}>
            <Text style={styles.form.fieldLabel}>Height</Text>
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={(newValue) => setHeight(parseInt(newValue) || 0)}
                value={height?.toString()}
                placeholder={isMetric ? 'Centimeters' : 'Inches'}
                keyboardType="numeric"
              />
              <View style={styles.form.unitBadge}>
                <Text style={styles.form.unitBadgeText}>{heightUnit}</Text>
              </View>
            </View>
          </View>

          <View style={styles.form.field}>
            <Text style={styles.form.fieldLabel}>Weight</Text>
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={(newValue) => setWeight(parseInt(newValue) || 0)}
                value={weight?.toString()}
                placeholder={isMetric ? 'Kilograms' : 'Pounds'}
                keyboardType="numeric"
              />
              <View style={styles.form.unitBadge}>
                <Text style={styles.form.unitBadgeText}>{weightUnit}</Text>
              </View>
            </View>
          </View>

          <View style={styles.form.field}>
            <Text style={styles.form.fieldLabel}>Experience Age</Text>
            <View style={styles.form.inputRow}>
              <TextInput
                style={styles.form.input}
                onChangeText={(newValue) => setExperienceAge(parseInt(newValue) || 0)}
                value={experienceAge?.toString()}
                placeholder="Years training"
                keyboardType="numeric"
              />
              <View style={styles.form.unitBadge}>
                <Text style={styles.form.unitBadgeText}>yrs</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.form.button} onPress={onButtonPress}>
            <Text style={styles.form.buttonText}>Save Profile</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
