import { useState } from 'react';
import { View, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/shared/constants/theme';
import { formatDateYMD } from '@/shared/constants/date';
import { BaseModal } from '@/shared/components/modals/BaseModal';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { IconSymbol } from '@/shared/components/ui/icon-symbol';
import { AppButton } from '@/shared/components/ui/AppButton';
import { GOAL_TYPES } from '../constants/goalConstants';
import { style } from '../style/styles.js';

const STATUS_CONFIG = {
    realistic: {
        label: 'Realistic',
        badgeStyle: { backgroundColor: '#dcfce7' },
        textStyle: { color: '#166534' },
    },
    notRealistic: {
        label: 'Not realistic',
        badgeStyle: { backgroundColor: '#fee2e2' },
        textStyle: { color: '#991b1b' },
    },
    pending: {
        label: 'Pending',
        badgeStyle: { backgroundColor: '#f1f5f9' },
        textStyle: { color: Colors.subtitle },
    },
};

export function GoalCard({ goal, onChange, onSave, onSelectDate }) {
    const [isAdditionalInfoVisible, setIsAdditionalInfoVisible] = useState(false);
    const goalType = GOAL_TYPES.find((type) => type.type === goal?.type);
    const status = goal?.isRealistic === true
        ? STATUS_CONFIG.realistic
        : goal?.isRealistic === false
          ? STATUS_CONFIG.notRealistic
          : STATUS_CONFIG.pending;

    return (
        <View style={style.goalCardSpacing}>
            <View style={style.goalCard}>
                <View style={style.goalHeader}>
                    <View style={style.goalIcon}>
                        <Ionicons
                            color={Colors.buttonPrimary}
                            name={goalType.icon}
                            size={22}
                        />
                    </View>
                    <View style={style.goalHeaderText}>
                        <Text style={style.goalTitle}>{goalType.name}</Text>
                        <Text style={style.calculatedText}>
                            {goal?.dateOfCalculation
                                ? `Calculated on\n${formatDateYMD(goal.dateOfCalculation)}`
                                : 'Not calculated yet'}
                        </Text>
                    </View>
                    <View style={[style.statusBadge, status.badgeStyle]}>
                        <Text style={[style.statusText, status.textStyle]}>
                            {status.label}
                        </Text>
                    </View>
                </View>
                <View style={style.fieldsRow}>
                    {goalType.targetLabel && (
                        <FieldWithLabel
                            label={goalType.targetLabel}
                            containerStyle={style.goalField}
                            inputStyle={style.goalInput}
                            value={goal?.targetValue?.toString?.() ?? ''}
                            keyboardType="decimal-pad"
                            onChangeText={(text) => onChange({ targetValue: text })}
                        />
                    )}
                    {goalType.secondaryTargetLabel && (
                        <FieldWithLabel
                            label={goalType.secondaryTargetLabel}
                            containerStyle={style.goalField}
                            inputStyle={style.goalInput}
                            value={goal?.targetValue2?.toString?.() ?? ''}
                            keyboardType="decimal-pad"
                            onChangeText={(text) => onChange({ targetValue2: text })}
                        />
                    )}
                    {goalType.hasTargetDate && (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={
                                goal?.targetDate
                                    ? `Target date ${formatDateYMD(goal.targetDate)}`
                                    : 'Select target date'
                            }
                            onPress={onSelectDate}
                            style={({ pressed }) => [
                                style.calendarButton,
                                pressed && style.calendarButtonPressed,
                            ]}
                        >
                            <IconSymbol
                                name="calendar"
                                size={18}
                                color={Colors.title}
                            />
                            <Text style={style.targetDateText} numberOfLines={1}>
                                {goal?.targetDate
                                    ? formatDateYMD(goal.targetDate)
                                    : 'Date'}
                            </Text>
                        </Pressable>
                    )}
                </View>
                <AppButton
                    label="Save and calculate ETA"
                    style={style.saveButton}
                    onPress={onSave}
                />
                <View style={style.etaMessageRow}>
                    <Text style={style.etaText}>
                        {goal?.message || 'Save your goal to calculate its ETA.'}
                    </Text>
                    {goal?.etaAdditionalInfo ? (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Show additional goal information"
                            onPress={() => setIsAdditionalInfoVisible(true)}
                            style={style.additionalInfoButton}
                        >
                            <Ionicons
                                name="information-circle-outline"
                                size={22}
                                color={Colors.buttonPrimary}
                            />
                        </Pressable>
                    ) : null}
                </View>
                {goal?.etaAdditionalInfo ? (
                    <BaseModal
                        visible={isAdditionalInfoVisible}
                        title="Additional information"
                        closeLabel="Close"
                        onClose={() => setIsAdditionalInfoVisible(false)}
                        onConfirm={() => setIsAdditionalInfoVisible(false)}
                    >
                        <Text style={style.additionalInfoText}>{goal.etaAdditionalInfo}</Text>
                    </BaseModal>
                ) : null}
            </View>
        </View>
    );
}
