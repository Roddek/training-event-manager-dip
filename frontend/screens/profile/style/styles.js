import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/constants/theme';

export const profileStyles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        backgroundColor: Colors.card,
        borderRadius: 20,
        padding: 20,
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.title,
        marginBottom: 6,
    },
    saveButton: {
        marginTop: 10,
        height: 48,
        borderRadius: 12,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '700',
    },
    snackbar: {
        position: 'absolute',
        bottom: 16,
        left: 20,
        right: 20,
        padding: 14,
        borderRadius: 8,
        backgroundColor: Colors.title,
        zIndex: 10,
        elevation: 8,
        overflow: 'hidden',
    },
    snackbarContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 42,
    },
    snackbarIcon: {
        marginRight: 10,
    },
    snackbarText: {
        color: Colors.white,
    },
    snackbarClose: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 5,
        padding: 8,
        justifyContent: 'center',
    },
    snackbarCloseText: {
        color: Colors.white,
        fontWeight: '700',
    },
    snackbarProgressTrack: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
    },
    snackbarProgress: {
        height: 3,
        backgroundColor: Colors.white,
    },
});