import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/shared/constants/theme';

const styles = StyleSheet.create({
    menu: {
        alignItems: 'flex-end',
        bottom: 86,
        gap: 10,
        position: 'absolute',
        right: 16,
    },
    option: {
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: 22,
        elevation: 6,
        flexDirection: 'row',
        paddingLeft: 16,
        paddingRight: 6,
        paddingVertical: 6,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.16,
        shadowRadius: 8,
    },
    optionIcon: {
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 18,
        height: 36,
        justifyContent: 'center',
        width: 36,
    },
    optionLabel: {
        color: Colors.title,
        fontSize: 14,
        fontWeight: '700',
        marginRight: 10,
    },
    button: {
        alignItems: 'center',
        backgroundColor: Colors.buttonPrimary,
        bottom: 16,
        borderRadius: 30,
        elevation: 8,
        height: 60,
        justifyContent: 'center',
        position: 'absolute',
        right: 16,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        width: 60,
    },
});

export function OptionFab({ options, onSelect, accessibilityLabel = 'Open options' }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {isOpen ? (
                <View style={styles.menu}>
                    {options.map((option) => (
                        <Pressable
                            key={option.key}
                            accessibilityRole="button"
                            accessibilityLabel={option.label}
                            onPress={() => {
                                setIsOpen(false);
                                onSelect(option);
                            }}
                            style={styles.option}
                        >
                            <Text style={styles.optionLabel}>{option.label}</Text>
                            <View style={styles.optionIcon}>
                                <Ionicons
                                    name={option.icon}
                                    size={20}
                                    color={Colors.buttonPrimary}
                                />
                            </View>
                        </Pressable>
                    ))}
                </View>
            ) : null}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={isOpen ? 'Close options' : accessibilityLabel}
                onPress={() => setIsOpen((open) => !open)}
                style={styles.button}
            >
                <Ionicons
                    name={isOpen ? 'close' : 'add'}
                    size={30}
                    color={Colors.white}
                />
            </Pressable>
        </>
    );
}
