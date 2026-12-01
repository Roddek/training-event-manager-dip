import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';

const fieldStyles = StyleSheet.create({
    field: {
        marginBottom: 14,
        flex: 1,
        minWidth: 0,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        color: Colors.title,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        minWidth: 0,
    },
    input: {
        flex: 1,
        minWidth: 0,
        height: 40,
        borderWidth: 1,
        borderColor: Colors.inputBorder,
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: Colors.white,
        color: Colors.title,
    },
    unitBadge: {
        minWidth: 56,
        height: 40,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: Colors.unitBadgeBg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    unitText: {
        fontSize: 12,
        fontWeight: '700',
        color: Colors.title,
    },
});

export function FieldWithLabel({
    label,
    value,
    onChangeText,
    placeholder,
    unitLabel,
    keyboardType,
    placeholderTextColor = Colors.placeholder,
    inputProps,
    containerStyle,
    inputStyle,
}) {
    return (
        <View style={[fieldStyles.field, containerStyle]}>
            {label ? <Text style={fieldStyles.label}>{label}</Text> : null}
            <View style={fieldStyles.inputRow}>
                <TextInput
                    placeholderTextColor={placeholderTextColor}
                    onChangeText={onChangeText}
                    value={value}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
                    style={[fieldStyles.input, inputStyle]}
                    {...inputProps}
                />
                {unitLabel ? (
                    <View style={fieldStyles.unitBadge}>
                        <Text style={fieldStyles.unitText}>{unitLabel}</Text>
                    </View>
                ) : null}
            </View>
        </View>
    );
}
