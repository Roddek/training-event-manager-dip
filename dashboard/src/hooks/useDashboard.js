import { useCallback, useEffect, useState } from 'react';
import { getDashboard, subscribeToDashboard } from '../services/dashboardService';

export function useDashboard() {
    const [state, setState] = useState({ data: null, loading: true, error: null });
    const refresh = useCallback(async () => {
        setState((current) => ({ ...current, loading: true, error: null }));
        try {
            setState({ data: await getDashboard(), loading: false, error: null });
        } catch (error) {
            setState((current) => ({ ...current, loading: false, error: error.message }));
        }
    }, []);

    useEffect(() => {
        refresh();
        return subscribeToDashboard((data) => setState({ data, loading: false, error: null }), () => {});
    }, [refresh]);

    return { ...state, refresh };
}
