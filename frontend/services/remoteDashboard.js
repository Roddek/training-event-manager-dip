import { io } from 'socket.io-client';
import { BASE_URL } from '@/hooks/useApi';

let socket;
const listeners = new Set();
const stateListeners = new Set();

function getSocketUrl() {
    try {
        return new URL(BASE_URL).origin;
    } catch {
        throw new Error('Remote dashboard requires a valid BACKEND_BASE_URL');
    }
}

function getSocket() {
    if (!socket) {
        socket = io(getSocketUrl(), {
            transports: ['websocket', 'polling'],
            autoConnect: true,
        });
        socket.on('connect', () => listeners.forEach((listener) => listener('connected')));
        socket.on('disconnect', () => listeners.forEach((listener) => listener('disconnected')));
        socket.io.on('reconnect_attempt', () =>
            listeners.forEach((listener) => listener('reconnecting')),
        );
        socket.on('remoteDashboard:state', (state) =>
            stateListeners.forEach((listener) => listener(state)),
        );
    }
    return socket;
}

function emit(event, payload) {
    return new Promise((resolve, reject) => {
        getSocket().emit(event, payload, (response) => {
            if (!response?.ok) {
                reject(new Error(response?.error || 'Remote dashboard request failed'));
                return;
            }
            resolve(response.state);
        });
    });
}

export function subscribeRemoteDashboard(listener) {
    listeners.add(listener);
    getSocket();
    return () => listeners.delete(listener);
}

export function subscribeRemoteDashboardState(listener) {
    stateListeners.add(listener);
    getSocket();
    return () => stateListeners.delete(listener);
}

export function requestRemoteDashboardState() {
    return emit('remoteDashboard:requestState');
}

export function addRemoteChart(chart) {
    return emit('remoteDashboard:addChart', chart);
}

export function updateRemoteChart(chart) {
    return emit('remoteDashboard:updateChart', chart);
}

export function removeRemoteChart(instanceId) {
    return emit('remoteDashboard:removeChart', { instanceId });
}

export function reorderRemoteCharts(instanceIds) {
    return emit('remoteDashboard:reorderCharts', instanceIds);
}
