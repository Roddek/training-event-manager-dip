/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/shared/constants/theme';

export function useThemeColor(
  props,
  colorName
) {
  const colorFromProps = props[colorName];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[colorName];
  }
}