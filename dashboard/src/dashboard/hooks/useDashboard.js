import { useCallback, useEffect, useRef, useState } from 'react';
import { getBackendHealth, getDashboard, subscribeToDashboard } from '../../services/dashboardService';

export function useDashboard() {
    const connectedOnce = useRef(false);
    const [state, setState] = useState({
        data: null,
        loading: true,
        error: null,
        appOnline: false,
        databaseOnline: false,
    });
    const refresh = useCallback(async () => {
        setState((current) => ({ ...current, loading: true, error: null }));
        try {
            const [dashboard] = await Promise.all([getDashboard(), getBackendHealth()]);
            setState((current) => ({
                ...current,
                data: dashboard,
                loading: false,
                error: null,
                appOnline: true,
                databaseOnline: true,
            }));
        } catch (error) {
            setState((current) => ({
                ...current,
                loading: false,
                error: error.message,
                appOnline: false,
                databaseOnline: false,
            }));
        }
    }, []);

    useEffect(() => {
        refresh();
        const subscription = subscribeToDashboard(
            (data) =>
                setState((current) => ({
                    ...current,
                    data,
                    loading: false,
                    error: null,
                    appOnline: true,
                    databaseOnline: true,
                })),
            () => setState((current) => ({ ...current, appOnline: false })),
        );
        subscription.socket.on('connect', () => {
            setState((current) => ({ ...current, appOnline: true }));
            if (connectedOnce.current) refresh();
            connectedOnce.current = true;
        });
        return subscription.unsubscribe;
    }, [refresh]);

    return { ...state, refresh };
}
