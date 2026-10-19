import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors } from '@/shared/constants/theme';

const buttonStyles = StyleSheet.create({
  button: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: Colors.buttonPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        buttonStyles.button,
        pressed && !disabled && buttonStyles.pressed,
        disabled && buttonStyles.disabled,
        style,
      ]}
    >
      <Text style={[buttonStyles.text, textStyle]}>{label}</Text>
    </Pressable>
  );
}
