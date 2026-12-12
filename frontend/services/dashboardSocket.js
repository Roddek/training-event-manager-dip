import { io } from 'socket.io-client';

export function subscribeToDashboard(onUpdate, onReconnect, socketUrl) {
    const socket = io(new URL(socketUrl).origin, { reconnection: true });
    let connectedOnce = false;

    socket.on('dashboard:updated', onUpdate);
    socket.on('connect', () => {
        if (connectedOnce) onReconnect?.();
        connectedOnce = true;
    });

    return () => socket.close();
}
