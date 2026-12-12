import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useModals, MODALS } from '@/hooks/useModal';
import { AXIOS_METHODS, useApi } from '@/hooks/useApi';
import { CalendarView } from './components/CalendarView';
import { WeeklyView } from './components/WeeklyView';
import { ListView } from './components/ListView';
import { AppButton } from '@/shared/components/ui/AppButton';
import { DEFAULT_DAY_COLOR, Views } from './constants/homeConstants';
import { normalizeEventDateKey, normalizeHexColor, toDateKey } from './utils/eventUtils';
import { homeStyles } from './style/styles.js';

export default function HomeScreen() {
    const { showModal } = useModals();
    const [eventsRaw, , , eventsApiCall] = useApi(AXIOS_METHODS.GET, '/event');
    const [tags] = useApi(AXIOS_METHODS.GET, '/tag');
    const [view, setView] = useState(Views.CALENDAR);
    const currentDate = toDateKey(new Date());

    const events = useMemo(() => {
        const list = Array.isArray(eventsRaw)
            ? eventsRaw
            : Array.isArray(eventsRaw?.events)
              ? eventsRaw.events
              : [];

        return list
            .map((event) => {
                const dateKey = normalizeEventDateKey(event?.date, toDateKey);
                return dateKey ? { ...event, date: dateKey } : event;
            })
            .filter(Boolean);
    }, [eventsRaw]);

    const openInfoModal = (eventLabel, dateKey) => {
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
        showModal(MODALS.ADD_EVENT_MODAL, {
            tags,
            normalizeHexColor: (color) => normalizeHexColor(color, DEFAULT_DAY_COLOR),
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

    const commonViewProps = {
        currentDate,
        events,
        openInfoModal,
        openAddEventModal,
        normalizeHexColor: (value) => normalizeHexColor(value, DEFAULT_DAY_COLOR),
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
            {view === Views.CALENDAR && <CalendarView {...commonViewProps} />}
            {view === Views.WEEKLY && <WeeklyView {...commonViewProps} />}
            {view === Views.LIST && <ListView {...commonViewProps} />}
        </View>
    );
}
