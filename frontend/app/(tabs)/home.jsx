import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useModals, MODALS } from '@/hooks/useModal';
import { AXIOS_METHODS, useApi } from '@/hooks/useApi';
import { Colors } from '@/constants/theme';
import { HEX_COLOR_REGEX } from '@/constants/constants';
import { CalendarView } from '@/components/home/CalendarView';
import { WeeklyView } from '@/components/home/WeeklyView';
import { ListView } from '@/components/home/ListView';
import { AppButton } from '@/components/ui/AppButton';

const DEFAULT_DAY_COLOR = Colors.white;

const Views = {
    CALENDAR: 'calendar',
    WEEKLY: 'weekly',
    LIST: 'list',
};

const homeStyles = StyleSheet.create({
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

export default function HomeScreen() {
    const { showModal } = useModals();
    const [eventsRaw, , , eventsApiCall] = useApi(AXIOS_METHODS.GET, '/event');
    const [tags] = useApi(AXIOS_METHODS.GET, '/tag');
    const [selectedDate, setSelectedDate] = useState(null);
    const [view, setView] = useState(Views.CALENDAR);
    const toDateKey = (date) => date.toISOString().split('T')[0];

    const currentDate = toDateKey(new Date());
    const presentedMonth = selectedDate?.slice(0, 7) ?? currentDate.slice(0, 7);

    const normalizeHexColor = (value) => {
        if (typeof value !== 'string') {
            return DEFAULT_DAY_COLOR;
        }

        const trimmed = value.trim();
        return HEX_COLOR_REGEX.test(trimmed) ? trimmed : DEFAULT_DAY_COLOR;
    };

    const normalizeEventDateKey = (value) => {
        if (!value) {
            return null;
        }

        if (typeof value === 'string') {
            return value.split('T')[0];
        }

        if (value instanceof Date && !Number.isNaN(value.getTime())) {
            return toDateKey(value);
        }

        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) {
            return null;
        }
        return toDateKey(parsed);
    };

    const events = useMemo(() => {
        const list = Array.isArray(eventsRaw)
            ? eventsRaw
            : Array.isArray(eventsRaw?.events)
              ? eventsRaw.events
              : [];

        return list
            .map((event) => {
                const dateKey = normalizeEventDateKey(event?.date);
                return dateKey ? { ...event, date: dateKey } : event;
            })
            .filter(Boolean);
    }, [eventsRaw]);

    const buildDayMetaFromEvents = (events) => {
        if (!Array.isArray(events)) {
            return {};
        }

        return events.reduce((acc, event) => {
            if (!event || !event.date) {
                return acc;
            }

            const dateKey = normalizeEventDateKey(event.date);
            if (!dateKey) {
                return acc;
            }
            const label = event.name ?? '';
            const color = event.tag?.color ?? DEFAULT_DAY_COLOR;

            acc[dateKey] = { label, color };
            return acc;
        }, {});
    };

    const dayMetaByDate = useMemo(() => buildDayMetaFromEvents(events), [events]);

    const openInfoModal = (eventLabel, dateKey) => {
        if (dateKey) {
            setSelectedDate(dateKey);
        }

        const list = Array.isArray(events) ? events : [];
        const selectedEvent = list.find(
            (event) =>
                event?.date === dateKey && (eventLabel === '—' ? true : event?.name === eventLabel),
        );

        showModal(MODALS.EVENT_DETAILS, {
            selectedEventLabel: eventLabel,
            selectedDate: dateKey,
            selectedTagName: selectedEvent?.tag?.name ?? '',
        });
    };

    const openAddEventModal = (eventLabel, dateKey) => {
        if (dateKey) {
            setSelectedDate(dateKey);
        }

        showModal(MODALS.ADD_EVENT_MODAL, {
            tags,
            normalizeHexColor: (color) => normalizeHexColor(color),
            selectedDate: dateKey,
            reloadEvents: eventsApiCall,
        });
    };

    const shiftToNextview = () => {
        const viewKeys = Object.values(Views);
        const currentIndex = viewKeys.indexOf(view);
        const nextIndex = (currentIndex + 1) % viewKeys.length;
        setView(viewKeys[nextIndex]);
    };

    return (
        <View style={homeStyles.container}>
            <AppButton
                label={
                    view === Views.CALENDAR || !view
                        ? 'Calendar View'
                        : view === Views.WEEKLY
                          ? 'Weekly View'
                          : 'List View'
                }
                onPress={shiftToNextview}
                style={homeStyles.viewToggleButton}
            />
            {view === Views.CALENDAR && (
                <CalendarView
                    currentDate={currentDate}
                    presentedMonth={presentedMonth}
                    events={events}
                    dayMetaByDate={dayMetaByDate}
                    openInfoModal={openInfoModal}
                    openAddEventModal={openAddEventModal}
                    setSelectedDate={setSelectedDate}
                    normalizeHexColor={normalizeHexColor}
                />
            )}
            {view === Views.WEEKLY && (
                <WeeklyView
                    currentDate={currentDate}
                    events={events}
                    openInfoModal={openInfoModal}
                    openAddEventModal={openAddEventModal}
                    normalizeHexColor={normalizeHexColor}
                />
            )}
            {view === Views.LIST && (
                <ListView
                    currentDate={currentDate}
                    events={events}
                    openInfoModal={openInfoModal}
                    openAddEventModal={openAddEventModal}
                    normalizeHexColor={normalizeHexColor}
                />
            )}
        </View>
    );
}
