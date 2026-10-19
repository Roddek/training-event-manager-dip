import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useModals, MODALS } from '@/hooks/useModal';
import { AXIOS_METHODS, useApi } from '@/hooks/useApi';
import { CalendarView } from './components/CalendarView';
import { WeeklyView } from './components/WeeklyView';
import { ListView } from './components/ListView';
import { AppButton } from '@/shared/components/ui/AppButton';
import { DEFAULT_DAY_COLOR, Views } from './constants/homeConstants';
import {
    buildDayMetaFromEvents,
    normalizeEventDateKey,
    normalizeHexColor,
    toDateKey,
} from './utils/eventUtils';
import { homeStyles } from './style/styles.js';

export default function HomeScreen() {
    const { showModal } = useModals();
    const [eventsRaw, , , eventsApiCall] = useApi(AXIOS_METHODS.GET, '/event');
    const [tags] = useApi(AXIOS_METHODS.GET, '/tag');
    const [selectedDate, setSelectedDate] = useState(null);
    const [view, setView] = useState(Views.CALENDAR);
    const currentDate = toDateKey(new Date());
    const presentedMonth = selectedDate?.slice(0, 7) ?? currentDate.slice(0, 7);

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

    const dayMetaByDate = useMemo(
        () =>
            buildDayMetaFromEvents(
                events,
                (value) => normalizeEventDateKey(value, toDateKey),
                DEFAULT_DAY_COLOR,
            ),
        [events],
    );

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
                    normalizeHexColor={(value) => normalizeHexColor(value, DEFAULT_DAY_COLOR)}
                />
            )}
            {view === Views.WEEKLY && (
                <WeeklyView
                    currentDate={currentDate}
                    events={events}
                    openInfoModal={openInfoModal}
                    openAddEventModal={openAddEventModal}
                    normalizeHexColor={(value) => normalizeHexColor(value, DEFAULT_DAY_COLOR)}
                />
            )}
            {view === Views.LIST && (
                <ListView
                    currentDate={currentDate}
                    events={events}
                    openInfoModal={openInfoModal}
                    openAddEventModal={openAddEventModal}
                    normalizeHexColor={(value) => normalizeHexColor(value, DEFAULT_DAY_COLOR)}
                />
            )}
        </View>
    );
}
