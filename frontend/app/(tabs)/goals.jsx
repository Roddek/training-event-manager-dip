import { ScrollView, View, Pressable, Text } from 'react-native';
import { Colors } from '@/constants/theme';
import { DropdownCard } from '@/components/goals/DropdownCard';
import { FieldWithLabel } from '@/components/ui/FieldWithLabel';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { FAB } from 'react-native-paper';
import { MODALS, useModals } from '@/hooks/useModal';
// import ParallaxScrollView from '@/components/parallax-scroll-view';
// import { ThemedView } from '@/components/themed-view';
// import { IconSymbol } from '@/components/ui/icon-symbol';
// import { Fonts } from '@/constants/theme';

const style = {
    container: {
        padding: 0,
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        padding: 8,
        paddingTop: 40,
        flex: 1,
    },
    goalContainer: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-end',
    },
    calendarButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: Colors.unitBadgeBg,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    calendarButtonPressed: {
        opacity: 0.85,
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        backgroundColor: Colors.buttonPrimary,
    },
    etaText: {
        color: Colors.otherText,
        fontSize: 12,
        paddingLeft: 8,
    },
};

export default function GoalsScreen() {
    const {showModal} = useModals();

    const handleOpenCalendarDialog = () => {
        showModal(MODALS.CALENDAR, {
            title: 'Select goal target date',
            onDateSelected: (date) => {
                console.log('Selected date:', date);
            },
        });
    }

    return (
        // <ParallaxScrollView
        //   headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
        //   headerImage={
        //     <IconSymbol
        //       size={310}
        //       color="#808080"
        //       name="chevron.left.forwardslash.chevron.right"
        //       style={styles.headerImage}
        //     />
        //   }>
        <View style={style.container}>
            <ScrollView style={style.scrollView} contentContainerStyle={{ paddingBottom: 96 }}>
                <DropdownCard
                    headerRowComponent={
                        <FieldWithLabel
                            placeholder="Data name"
                            containerStyle={{ marginBottom: 0 }}
                        />
                    }
                >
                    <FieldWithLabel placeholder="Current value" />
                    <View style={style.goalContainer}>
                        <FieldWithLabel placeholder="Goal value" />
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Open calendar"
                            onPress={handleOpenCalendarDialog}
                            style={({ pressed }) => [
                                style.calendarButton,
                                pressed && style.calendarButtonPressed,
                            ]}
                        >
                            <IconSymbol name="calendar" size={20} color={Colors.title} />
                        </Pressable>
                    </View>
                    <Text style={style.etaText}>
                        ETA algorythm coming soon...
                    </Text>
                </DropdownCard>
            </ScrollView>

            <FAB
                icon="plus"
                style={style.fab}
                color={Colors.white}
                onPress={() => console.log('Pressed')}
            />
        </View>
        // </ParallaxScrollView>
    );
}
