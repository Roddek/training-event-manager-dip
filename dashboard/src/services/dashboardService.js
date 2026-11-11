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

export function subscribeToDashboard(onUpdate, onError) {
    const socket = io(socketUrl, { reconnection: true });
    socket.on('dashboard:updated', onUpdate);
    socket.on('connect_error', onError);
    return () => socket.close();
}
