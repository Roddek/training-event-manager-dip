import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from '@/screens/home/HomeScreen';
import { ModalContextProvider } from '@/hooks/useModal';

const mockEventApiCall = jest.fn();
const mockPostEvent = jest.fn();
let mockEvents = [];

jest.mock('@/hooks/useApi', () => {
    const actual = jest.requireActual('@/hooks/useApi');
    return {
        ...actual,
        useApi: (method, uri) => {
            if (uri === '/event') return [mockEvents, false, false, mockEventApiCall];
            if (uri === '/tag') return [[{ name: 'Training', color: '#123456' }], false, false];
            return [false, false, false, jest.fn()];
        },
        doApiCall: (...args) => {
            mockPostEvent(...args);
        },
    };
});

jest.mock('react-native-calendars', () => {
    const React = require('react');
    const { Text, View } = require('react-native');

    return {
        Calendar: ({ dayComponent }) => (
                <View>
                    {React.cloneElement(
                        dayComponent({
                            date: { dateString: '2025-03-15', day: 15 },
                            state: 'current',
                        }),
                        { accessibilityRole: 'button', accessibilityLabel: 'March 15' },
                    )}
                <Text>Calendar</Text>
            </View>
        ),
    };
});

jest.mock('react-native-gifted-charts', () => {
    const React = require('react');
    const { Pressable, Text, View } = require('react-native');

    return {
        BarChart: ({ data, showValuesAsTopLabel, width, xAxisLength }) => (
            <View testID="event-bar-chart">
                <Text testID="event-chart-options">
                    {`${width}:${showValuesAsTopLabel}:${xAxisLength}`}
                </Text>
                {data.map((item) => (
                    <Pressable
                        key={item.label}
                        testID={`event-bar-${item.label}`}
                        onPress={item.onPress}
                    >
                        <Text>{item.label}</Text>
                    </Pressable>
                ))}
            </View>
        ),
    };
});

function renderHome() {
    return render(
        <SafeAreaProvider
            initialMetrics={{
                frame: { x: 0, y: 0, width: 375, height: 812 },
                insets: { top: 0, right: 0, bottom: 0, left: 0 },
            }}
        >
            <ModalContextProvider>
                <HomeScreen />
            </ModalContextProvider>
        </SafeAreaProvider>,
    );
}

function openEventPopup() {
    fireEvent(screen.getByRole('button', { name: 'March 15' }), 'onLongPress');
}

describe('Home event creation popup integration', () => {
    beforeEach(() => {
        mockEventApiCall.mockReset();
        mockPostEvent.mockReset();
        mockEvents = [];
    });

    it('truncates long event names to one line in calendar day cells', () => {
        const eventName = 'An event name that is much too long for the calendar day cell';
        mockEvents = [{ name: eventName, date: '2025-03-15', tag: { color: '#123456' } }];

        renderHome();

        expect(screen.getByText(eventName).props).toMatchObject({
            numberOfLines: 1,
            ellipsizeMode: 'tail',
        });
    });

    it('opens from a calendar date, exposes fields, and cancels without creating an event', () => {
        renderHome();
        openEventPopup();

        expect(screen.getByText('Add Event')).toBeOnTheScreen();
        expect(screen.getByPlaceholderText('Event Name')).toBeOnTheScreen();
        expect(screen.getByPlaceholderText('Select tag')).toBeOnTheScreen();
        expect(screen.getByPlaceholderText('Color')).toBeOnTheScreen();

        fireEvent.press(screen.getByRole('button', { name: 'Close modal' }));
        expect(screen.queryByText('Add Event')).not.toBeOnTheScreen();
        expect(mockPostEvent).not.toHaveBeenCalled();
    });

    it('insets the x-axis, hides bar-top values, and opens an event date list when a bar is pressed', () => {
        const currentMonth = new Date().toISOString().slice(0, 7);
        mockEvents = [
            { name: 'Morning run', date: `${currentMonth}-15`, tag: { id: 'tag-1', color: '#123456' } },
            { name: 'Morning run', date: `${currentMonth}-01`, tag: { id: 'tag-1', color: '#123456' } },
        ];

        renderHome();
        fireEvent(screen.getByTestId('event-chart-card'), 'layout', {
            nativeEvent: { layout: { width: 360, height: 200, x: 0, y: 0 } },
        });

        expect(screen.getByTestId('event-chart-options')).toHaveTextContent('344:false:309');
        expect(screen.queryByText('Morning run - 2')).toBeNull();

        fireEvent.press(screen.getByTestId('event-bar-Morning run'));

        expect(screen.getByText('Morning run - 2')).toBeOnTheScreen();
        expect(
            screen.getByText(`${currentMonth.replace('-', '. ')}. 01.\n${currentMonth.replace('-', '. ')}. 15.`),
        ).toBeOnTheScreen();
    });

    it('maintains event name, tag, color, and calendar-selected date in the API payload', async () => {
        renderHome();
        openEventPopup();

        fireEvent.changeText(screen.getByPlaceholderText('Event Name'), 'Morning run');
        fireEvent(screen.getByPlaceholderText('Select tag'), 'onFocus');
        fireEvent.press(screen.getByText('Training'));
        fireEvent.changeText(screen.getByPlaceholderText('Color'), '#abcdef');
        fireEvent.press(screen.getByText('Save'));

        await waitFor(() => expect(mockPostEvent).toHaveBeenCalled());
        expect(mockPostEvent.mock.calls[0][0]).toBe('POST');
        expect(mockPostEvent.mock.calls[0][1]).toBe('/event');
        expect(mockPostEvent.mock.calls[0][4]).toEqual({
            name: 'Morning run',
            date: '2025-03-15',
            tag: { name: 'Training', color: '#abcdef' },
        });
    });

    it('reloads events and closes after a successful creation response', async () => {
        renderHome();
        openEventPopup();
        fireEvent.changeText(screen.getByPlaceholderText('Event Name'), 'Swim');
        fireEvent.press(screen.getByText('Save'));

        const [, , onSuccess] = mockPostEvent.mock.calls[0];
        onSuccess({ id: 'event-1' });
        await waitFor(() => expect(mockEventApiCall).toHaveBeenCalled());
        expect(screen.queryByText('Add Event')).not.toBeOnTheScreen();
    });

    it('shows a retry toast after a failed save and keeps the popup open', async () => {
        const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
        renderHome();
        openEventPopup();
        fireEvent.changeText(screen.getByPlaceholderText('Event Name'), 'Failed event');
        fireEvent.press(screen.getByText('Save'));

        const [, , , onFailure] = mockPostEvent.mock.calls[0];
        expect(onFailure).toEqual(expect.any(Function));
        act(() => onFailure('Server unavailable'));

        expect(await screen.findByText('An error occured, please try again')).toBeOnTheScreen();
        expect(consoleLog).toHaveBeenCalledWith('Error saving event:', 'Server unavailable');
        expect(screen.getByText('Add Event')).toBeOnTheScreen();
        expect(screen.getByDisplayValue('Failed event')).toBeOnTheScreen();
        consoleLog.mockRestore();
    });
});
