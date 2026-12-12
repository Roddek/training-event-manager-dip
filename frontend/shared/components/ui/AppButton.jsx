import React from 'react';
import { StyleSheet } from 'react-native';
import { Button as PaperButton } from 'react-native-paper';
import { Colors } from '@/shared/constants/theme';

const buttonStyles = StyleSheet.create({
  button: {
    borderRadius: 10,
  },
  disabled: {
    opacity: 0.6,
  },
  content: {
    height: 44,
    paddingHorizontal: 12,
  },
  text: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});

export function AppButton({
  label,
  onPress,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const resolvedStyle = StyleSheet.flatten(style);

  return (
    <PaperButton
      mode="contained"
      compact
      uppercase={false}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      disabled={disabled}
      buttonColor={Colors.buttonPrimary}
      textColor={Colors.white}
      style={[
        buttonStyles.button,
        disabled && buttonStyles.disabled,
        style,
      ]}
      contentStyle={[buttonStyles.content, { height: resolvedStyle?.height ?? 44 }]}
      labelStyle={[buttonStyles.text, textStyle]}
    >
      {label}
    </PaperButton>
  );
}
