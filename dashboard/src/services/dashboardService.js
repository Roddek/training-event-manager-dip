import { io } from 'socket.io-client';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const socketUrl = import.meta.env.VITE_SOCKET_URL || apiUrl;

async function request(path, options = {}) {
    const response = await fetch(`${apiUrl}/1.0${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || `Request failed (${response.status})`);
    }
    return response.json();
}

export const getDashboard = () => request('/dashboard');
export const addDashboardChart = (trackId) =>
    request('/dashboard/charts', { method: 'POST', body: JSON.stringify({ trackId }) });
export const removeDashboardChart = (trackId) =>
    request(`/dashboard/charts/${encodeURIComponent(trackId)}`, { method: 'DELETE' });
export const updateDashboardOrder = (trackIds) =>
    request('/dashboard/charts', {
        method: 'PATCH',
        body: JSON.stringify({ trackIds }),
    });
export const updateInitialWeight = (trackId, initialWeight, initialBodyFatPct) =>
    request(`/track/${encodeURIComponent(trackId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ initialWeight, initialBodyFatPct }),
    });
export const updateMeasurement = (trackId, measurement) =>
    request(`/track/${encodeURIComponent(trackId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
            measurementType: measurement.type,
            value: measurement.value,
            date: new Date().toISOString(),
        }),
    });
export const updateMeasurementColor = (trackId, measurementType, color) =>
    request(`/track/${encodeURIComponent(trackId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ measurementType, color }),
    });
export const updateUserBodyFat = (currentBodyFatPct) =>
    request('/user', {
        method: 'PATCH',
        body: JSON.stringify({ currentBodyFatPct }),
    });
export const deleteTrackedMeasurement = (trackId, measurementId) =>
    request(`/track/${encodeURIComponent(trackId)}/data/${encodeURIComponent(measurementId)}`, {
        method: 'DELETE',
    });
export const addTrackedLBM = (trackId, lbm) =>
    request(`/track/${encodeURIComponent(trackId)}/data`, {
        method: 'POST',
        body: JSON.stringify({ type: 'lbm', value: lbm, date: new Date().toISOString() }),
    });
export const deleteTrackedLBM = (trackId, measurementId) =>
    request(`/track/${encodeURIComponent(trackId)}/data/${encodeURIComponent(measurementId)}`, {
        method: 'DELETE',
    });
export const addTrackedFatMass = (trackId, fatMassKg) =>
    request(`/track/${encodeURIComponent(trackId)}/data`, {
        method: 'POST',
        body: JSON.stringify({ type: 'fatMass', value: fatMassKg, date: new Date().toISOString() }),
    });
export const deleteTrackedFatMass = (trackId, measurementId) =>
    request(`/track/${encodeURIComponent(trackId)}/data/${encodeURIComponent(measurementId)}`, {
        method: 'DELETE',
    });
export const getBackendHealth = async () => {
    const response = await fetch(`${apiUrl}/health`);
    if (!response.ok) throw new Error('Backend is unavailable');
    return true;
};

export function subscribeToDashboard(onUpdate, onError) {
    const socket = io(socketUrl, { reconnection: true });
    socket.on('dashboard:updated', onUpdate);
    socket.on('connect_error', onError);
    return { socket, unsubscribe: () => socket.close() };
}
