import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/constants/theme';

export const homeStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        paddingTop: 8,
        paddingBottom: 8,
        paddingHorizontal: 16,
    },
    viewToggleButton: {
        marginBottom: 8,
    },
});