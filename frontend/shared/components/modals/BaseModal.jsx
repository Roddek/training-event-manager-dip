import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';

const modalStyles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: Colors.card,
        margin: 20,
        width: '90%',
        maxWidth: 420,
        borderRadius: 20,
        padding: 35,
        alignItems: 'stretch',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    headerSide: {
        width: 32,
        height: 32,
    },
    title: {
        flex: 1,
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 18,
        color: Colors.title,
    },
    closeButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeIcon: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.subtitle,
        lineHeight: 18,
    },
    button: {
        borderRadius: 20,
        marginTop: 15,
        padding: 10,
        elevation: 2,
    },
    buttonClose: {
        backgroundColor: Colors.buttonPrimary,
    },
    textStyle: {
        color: Colors.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export function BaseModal({
    visible,
    title,
    closeLabel = 'Close',
    children,
    onClose,
    onConfirm,
}) {
    return (
        <Modal
            statusBarTranslucent={true}
            animationType="slide"
            transparent
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={modalStyles.centeredView}>
                <View style={modalStyles.container}>
                    {title && (
                        <View style={modalStyles.headerRow}>
                            <View style={modalStyles.headerSide} />
                            <Text style={modalStyles.title}>{title}</Text>
                            <Pressable
                                onPress={onClose}
                                style={modalStyles.closeButton}
                                accessibilityRole="button"
                                accessibilityLabel="Close modal"
                                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                            >
                                <Text style={modalStyles.closeIcon}>×</Text>
                            </Pressable>
                        </View>
                    )}
                    {children}
                    <Pressable
                        style={[modalStyles.button, modalStyles.buttonClose]}
                        onPress={onConfirm}
                    >
                        <Text style={modalStyles.textStyle}>{closeLabel}</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}
