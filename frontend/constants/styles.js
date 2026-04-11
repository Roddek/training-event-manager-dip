import { StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';

export const DEFAULT_DAY_COLOR = Colors.white;

export const palette = {
  screen: '#eef2ff',
  card: '#ffffff',
  title: '#0f172a',
  subtitle: '#475569',
  muted: '#334155',
  metricRowBg: '#f8fafc',
  unitBadgeBg: '#e2e8f0',
  buttonPrimary: '#2563eb',
  switchTrackOff: '#94a3b8',
  switchTrackOn: '#60a5fa',
  cardShadow: '#1f2937',
};

const homeScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.screen,
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  chartCard: {
    flex: 1,
    backgroundColor: palette.card,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: palette.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chart: {
    marginLeft: '-15%',
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: 40,
    color: Colors.grayDisabled,
  },
});

const calendarStyles = StyleSheet.create({
  container: {
    paddingTop: 8,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: palette.card,
    marginBottom: 16,
    shadowColor: palette.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  emptyDay: {
    width: 42,
    height: 50,
    marginVertical: 4,
  },
  dayContainer: {
    width: 42,
    height: 50,
    marginVertical: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DEFAULT_DAY_COLOR,
  },
  currentDayContainer: {
    borderColor: Colors.currentDay,
    borderWidth: 1,
  },
  currentDayText: {
    color: Colors.currentDay,
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.black,
    lineHeight: 16,
    textAlign: 'center',
    width: '100%',
  },
  dayLabel: {
    fontSize: 8,
    color: Colors.black,
    lineHeight: 11,
    textAlign: 'center',
    width: '100%',
  },
  dayDisabled: {
    color: Colors.grayDisabled,
  },
});

const formStyles = StyleSheet.create({
  field: {
    marginBottom: 14,
    width: '100%',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.muted,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
    color: Colors.inputText,
  },
  unitBadge: {
    minWidth: 56,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: palette.unitBadgeBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.muted,
  },
  button: {
    marginTop: 10,
    height: 48,
    backgroundColor: palette.buttonPrimary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

const profileScreenStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.screen,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: palette.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: palette.title,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: palette.subtitle,
    marginBottom: 18,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.metricRowBg,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 18,
  },
  metricText: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.title,
  },
});

const groupedStyles = {
  home: homeScreenStyles,
  profile: profileScreenStyles,
  calendar: calendarStyles,
  form: formStyles,
};

export default groupedStyles;