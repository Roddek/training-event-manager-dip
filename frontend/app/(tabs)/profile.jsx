import { StyleSheet, View, Text, TextInput, Switch, Pressable, ScrollView } from 'react-native';
import { doApiCall, useApi } from '../../hooks/useApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { METRIC_IMPERIAL_HEIGHT_CONVERSION, METRIC_IMPERIAL_WEIGHT_CONVERSION } from '../../constants/constants';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eef2ff',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#1f2937',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 18,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 18,
  },
  metricText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  unitBadge: {
    minWidth: 56,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  button: {
    marginTop: 10,
    height: 48,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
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
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Your Profile</Text>
          <Text style={styles.subtitle}>Set your body metrics and training experience.</Text>

          <View style={styles.metricRow}>
            <Text style={styles.metricText}>{isMetric ? 'Metric Units' : 'Imperial Units'}</Text>
            <Switch
              trackColor={{ false: '#94a3b8', true: '#60a5fa' }}
              thumbColor={isMetric ? '#2563eb' : '#f8fafc'}
              ios_backgroundColor="#94a3b8"
              onValueChange={onIsMetricChange}
              value={isMetric}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Age</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={(newValue) => setAge(parseInt(newValue) || 0)}
                value={age?.toString()}
                placeholder="Years"
                keyboardType="numeric"
              />
              <View style={styles.unitBadge}>
                <Text style={styles.unitBadgeText}>yrs</Text>
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Height</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={(newValue) => setHeight(parseInt(newValue) || 0)}
                value={height?.toString()}
                placeholder={isMetric ? 'Centimeters' : 'Inches'}
                keyboardType="numeric"
              />
              <View style={styles.unitBadge}>
                <Text style={styles.unitBadgeText}>{heightUnit}</Text>
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Weight</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={(newValue) => setWeight(parseInt(newValue) || 0)}
                value={weight?.toString()}
                placeholder={isMetric ? 'Kilograms' : 'Pounds'}
                keyboardType="numeric"
              />
              <View style={styles.unitBadge}>
                <Text style={styles.unitBadgeText}>{weightUnit}</Text>
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Experience Age</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                onChangeText={(newValue) => setExperienceAge(parseInt(newValue) || 0)}
                value={experienceAge?.toString()}
                placeholder="Years training"
                keyboardType="numeric"
              />
              <View style={styles.unitBadge}>
                <Text style={styles.unitBadgeText}>yrs</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.button} onPress={onButtonPress}>
            <Text style={styles.buttonText}>Save Profile</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
