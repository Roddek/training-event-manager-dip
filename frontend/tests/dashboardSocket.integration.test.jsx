import { io } from 'socket.io-client';
import { subscribeToDashboard } from '../services/dashboardSocket';

jest.mock('socket.io-client', () => ({ io: jest.fn() }));

describe('mobile dashboard socket synchronization', () => {
    test('refreshes on dashboard updates and after reconnects', () => {
        const listeners = new Map();
        const socket = {
            on: jest.fn((event, listener) => listeners.set(event, listener)),
            close: jest.fn(),
        };
        io.mockReturnValue(socket);
        const refresh = jest.fn();

        const unsubscribe = subscribeToDashboard(
            refresh,
            refresh,
            'http://localhost:3000/1.0',
        );

        listeners.get('dashboard:updated')();
        listeners.get('connect')();
        expect(refresh).toHaveBeenCalledTimes(1);
        listeners.get('connect')();
        expect(refresh).toHaveBeenCalledTimes(2);
        expect(io).toHaveBeenCalledWith('http://localhost:3000', { reconnection: true });

        unsubscribe();
        expect(socket.close).toHaveBeenCalled();
    });
});
