import React from 'react';
import { SvgLineChart } from './SvgLineChart.jsx';
import {
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '../../../frontend/shared/utils/gompertz.js';
import { generateThomasMartinHeymsfieldData } from '../../../frontend/shared/utils/thomasMartinHeymsfield.js';
function monthPosition(date, start) {
    const current = new Date(date);
    const initial = new Date(start);
    if (Number.isNaN(current.getTime()) || Number.isNaN(initial.getTime())) return 0;
    const month = (current.getUTCFullYear() - initial.getUTCFullYear()) * 12 + current.getUTCMonth() - initial.getUTCMonth();
    const days = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 0)).getUTCDate();
    return month + (current.getUTCDate() - 1) / days;
}

export function MuscleChart({ track, user }) {
    if (!user || !Number.isFinite(track.initialLBM)) return <Empty text="Complete your profile and initialize this chart to see muscle-growth prediction." />;
    const required = [user.height, user.wrist, user.ankle, user.currentBodyFatPct, user.experienceLevel];
    if (!required.every(Number.isFinite)) return <Empty text="Complete your profile to see muscle-growth prediction." />;
    const maxLBM = calculateMaxPossibleMuscleMass(user.height, user.wrist, user.ankle, user.currentBodyFatPct);
    let result;
    try {
        result = generateGompertzData({ initialCurrentLBM: track.initialLBM, maxLBM, experienceLevel: user.experienceLevel, startDate: track.startDate, months: 12, stepMonths: 1 });
    } catch (error) {
        return <Empty text={error.message} />;
    }
    const points = result.data.map((point, index) => ({
        ...point,
        date: new Date(Date.UTC(new Date(track.startDate).getUTCFullYear(), new Date(track.startDate).getUTCMonth() + index, 1)).toISOString(),
    }));
    const measurements = track.trackedLBMs.map((item) => ({ ...item, value: item.lbm })).filter((item) => monthPosition(item.date, track.startDate) <= 12);
    return <><p className="initial-value">Initial LBM <b>{track.initialLBM.toFixed(1)} kg</b></p><SvgLineChart points={points} measurements={measurements} color="#2563eb" /><p className="endpoint">Start: {points[0].value.toFixed(1)} kg | Last: {points.at(-1).value.toFixed(1)} kg</p></>;
}

export function FatChart({ track, user }) {
    const required = [user?.weight, user?.currentBodyFatPct, user?.height, user?.age, user?.activityLevel, user?.dailyCalorieIntake];
    if (!required.every(Number.isFinite)) return <Empty text="Complete your profile to see fat-loss prediction." />;
    let result;
    try {
        result = generateThomasMartinHeymsfieldData({ initialWeightKg: user.weight, currentBodyFatPct: user.currentBodyFatPct, heightCm: user.height, ageYears: user.age, isMale: true, activityMultiplier: user.activityLevel, dailyCalorieIntake: user.dailyCalorieIntake, startDate: track.startDate, months: 48, stepDays: 7 });
    } catch (error) {
        return <Empty text={error.message} />;
    }
    const points = result.data.filter((point) => point.fatMassKg > 0).map((point) => ({ ...point, value: point.fatMassKg }));
    const measurements = track.trackedFatMasses.map((item) => ({ ...item, value: item.fatMassKg }));
    return <><p className="initial-value">Initial fat mass <b>{(user.weight * user.currentBodyFatPct / 100).toFixed(1)} kg</b></p><SvgLineChart points={points} measurements={measurements} color="#dc2626" /><p className="endpoint">Start: {points[0].value.toFixed(1)} kg | Last: {points.at(-1).value.toFixed(1)} kg</p></>;
}

function Empty({ text }) { return <div className="empty-chart">{text}</div>; }
