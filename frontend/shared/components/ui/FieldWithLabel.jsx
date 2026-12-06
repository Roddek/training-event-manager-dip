import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TextInput as PaperTextInput } from 'react-native-paper';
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
        backgroundColor: Colors.white,
    },
    inputOutline: {
        borderRadius: 8,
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
    const resolvedInputStyle = StyleSheet.flatten(inputStyle) || {};
    const {
        backgroundColor = Colors.white,
        borderColor = Colors.inputBorder,
        borderRadius = 8,
        borderWidth,
        color = Colors.title,
        height = 40,
        minWidth,
        paddingHorizontal = 12,
        ...contentStyle
    } = resolvedInputStyle;

    return (
        <View style={[fieldStyles.field, containerStyle]}>
            {label ? <Text style={fieldStyles.label}>{label}</Text> : null}
            <View style={fieldStyles.inputRow}>
                <PaperTextInput
                    mode="outlined"
                    dense
                    textColor={color}
                    outlineColor={borderColor}
                    activeOutlineColor={borderColor}
                    outlineStyle={[
                        fieldStyles.inputOutline,
                        { borderRadius },
                        borderWidth ? { borderWidth } : null,
                    ]}
                    contentStyle={[{ paddingHorizontal }, contentStyle]}
                    style={[fieldStyles.input, { backgroundColor, height, minWidth }]}
                    placeholderTextColor={placeholderTextColor}
                    onChangeText={onChangeText}
                    value={value}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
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
