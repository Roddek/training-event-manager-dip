import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import ProfileScreen from '@/screens/profile/ProfileScreen';

const mockDoApiCall = jest.fn();
const mockProfile = {
    age: 30,
    height: 175,
    weight: 61,
    experienceLevel: 2,
    currentBodyFatPct: 20,
    wrist: 17,
    ankle: 24,
    activityLevel: 1.55,
    dailyCalorieIntake: 2200,
};

jest.mock('@/hooks/useApi', () => ({
    useApi: () => [mockProfile, false, false],
    doApiCall: (...args) => mockDoApiCall(...args),
}));

jest.mock('@/shared/components/DropdownSelect', () => {
    const React = require('react');
    const { Text } = require('react-native');

    return function MockDropdownSelect() {
        return <Text>Dropdown</Text>;
    };
});

describe('profile decimal inputs', () => {
    beforeEach(() => {
        mockDoApiCall.mockReset();
    });

    it('preserves fractional height and weight while typing and saves them as numbers', async () => {
        render(<ProfileScreen />);

        await waitFor(() => expect(screen.getByDisplayValue('61')).toBeOnTheScreen());
        fireEvent.changeText(screen.getByDisplayValue('175'), '175.5');
        fireEvent.changeText(screen.getByDisplayValue('61'), '61.4');

        expect(screen.getByDisplayValue('175.5')).toBeOnTheScreen();
        expect(screen.getByDisplayValue('61.4')).toBeOnTheScreen();
        fireEvent.press(screen.getByText('Save Profile'));

        await waitFor(() => expect(mockDoApiCall).toHaveBeenCalled());
        expect(mockDoApiCall.mock.calls[0][0]).toBe('POST');
        expect(mockDoApiCall.mock.calls[0][1]).toBe('/user');
        expect(mockDoApiCall.mock.calls[0][4]).toMatchObject({
            height: 175.5,
            weight: 61.4,
        });
    });
});
