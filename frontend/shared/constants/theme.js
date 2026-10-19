import { Platform } from 'react-native';

const DEFAULT_WHITE = '#ffffff';
const DEFAULT_BLACK = '#000000';

export const Colors = {
  background: '#eef2ff',
  activeTabIcon: DEFAULT_WHITE,
  white: DEFAULT_WHITE,
  black: DEFAULT_BLACK,
  otherMonthDay: '#9a9a9a',
  inputBorder: '#cbd5e1',
  currentDay: '#2563eb',
  card: DEFAULT_WHITE,
  title: '#0f172a',
  subtitle: '#475569',
  metricSwitchRowBg: '#f8fafc',
  unitBadgeBg: '#e2e8f0',
  buttonPrimary: '#2563eb',
  switchTrackOff: '#94a3b8',
  switchTrackOn: '#60a5fa',
  cardShadow: '#1f2937',
  pieChartInnerBackground: '#ffffff',
  pieChartStroke: '#ffffff',
  placeholder: '#94a3b8',
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
