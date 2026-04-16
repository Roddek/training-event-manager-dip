import { useState } from 'react';
import { Button, Pressable, StyleSheet, Text } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';
import { doApiCall } from '@/hooks/useApi';

export default function GoalsScreen() {
  const [testResult, setTestResult] = useState('');

  const onTestPress = () => {
    setTestResult('Loading...');
    doApiCall('GET',
      '/test',
      (responseData) => {
        const title = responseData?.title;
        setTestResult(title ? `Response: ${title}` : 'Success, but no title returned.');
      },
      (errorMessage) => {
        const message = errorMessage || 'Request failed.';
        setTestResult(`Error: ${message}`);
      }
    );
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }>
			<ThemedText>TODO: Implement goals</ThemedText>
      <Button title="Test GET /test" style={styles.button} onPress={onTestPress} />
      <Pressable style={styles.button} onPress={() => setTestResult('')}>
        <Text style={styles.buttonText}>Clear Result</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => {}}>
        <Text style={styles.buttonText}>Clear Result</Text>
      </Pressable>

      {testResult ? <ThemedText style={styles.resultText}>{testResult}</ThemedText> : null}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    marginTop: 12,
    height: 44,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  resultText: {
    marginTop: 10,
  },
});
