import React from 'react';
import { render, screen } from '@testing-library/react-native';
import GoalsScreen from '@/screens/goals/GoalsScreen';

jest.mock('@/hooks/useApi', () => ({
    AXIOS_METHODS: { GET: 'GET', PATCH: 'PATCH', POST: 'POST' },
    doApiCall: jest.fn(),
    useApi: (() => {
        const goals = [];
        const profile = { user: { weight: 80, currentBodyFatPct: 20, height: 175 } };
        return (_method, uri) => (
            uri === '/goal'
                ? [goals, false, false, jest.fn()]
                : [profile, false, false, jest.fn()]
        );
    })(),
}));

jest.mock('@/hooks/useModal', () => ({
    MODALS: { CALENDAR: 'CALENDAR' },
    useModals: () => ({ showModal: jest.fn() }),
}));

describe('Goals screen cards', () => {
    it('renders goal forms through GoalCard for fat loss and muscle gain', async () => {
        render(<GoalsScreen />);

        expect(await screen.findByText('Fat loss')).toBeOnTheScreen();
        expect(screen.getByText('Muscle gain')).toBeOnTheScreen();
        expect(screen.getByText('Target weight [kg]')).toBeOnTheScreen();
        expect(screen.getByText('Weight [kg]')).toBeOnTheScreen();
        expect(screen.getByText('Body fat [%]')).toBeOnTheScreen();
        expect(screen.getAllByRole('button', { name: 'Select target date' })).toHaveLength(2);
    });
});
