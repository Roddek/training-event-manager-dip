import React, { useState } from 'react';
import Button from '@mui/material/Button';
import { SvgLineChart } from './SvgLineChart.jsx';
import {
    addTrackedFatMass,
    addTrackedLBM,
    deleteTrackedFatMass,
    deleteTrackedLBM,
} from '../services/dashboardService.js';
import {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    generateGompertzData,
} from '../../../frontend/shared/utils/gompertz.js';
import { generateThomasMartinHeymsfieldData } from '../../../frontend/shared/utils/thomasMartinHeymsfield.js';
import { updateInitialWeight } from '../services/dashboardService.js';
import { MeasurementInputRow } from './MeasurementInputRow.jsx';

function monthPosition(date, start) {
    const current = new Date(date);
    const initial = new Date(start);
    if (Number.isNaN(current.getTime()) || Number.isNaN(initial.getTime())) return 0;
    const month = (current.getUTCFullYear() - initial.getUTCFullYear()) * 12 + current.getUTCMonth() - initial.getUTCMonth();
    const days = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 0)).getUTCDate();
    return month + (current.getUTCDate() - 1) / days;
}

export function MuscleChart({ track, user, onUpdated }) {
    const [input, setInput] = useState('');
    const [months, setMonths] = useState(12);
    const [setupError, setSetupError] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const createChart = async () => {
        const bodyWeight = Number(user?.weight);
        const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
            ? track.initialBodyFatPct
            : user?.currentBodyFatPct;
        if (!Number.isFinite(bodyWeight) || bodyWeight <= 0) {
            setSetupError('Add a valid weight to your profile.');
            return;
        }
        if (!Number.isFinite(bodyFatPct) || bodyFatPct < 0 || bodyFatPct >= 100) {
            setSetupError('Complete your body-fat profile before creating this chart.');
            return;
        }

        setIsCreating(true);
        setSetupError('');
        try {
            await updateInitialWeight(track.id, bodyWeight, bodyFatPct);
            onUpdated();
        } catch (error) {
            setSetupError(`Unable to create chart: ${error.message}`);
        } finally {
            setIsCreating(false);
        }
    };

    if (!Number.isFinite(track.initialWeight)) {
        return (
            <div className="muscle-setup">
                <p>Use your profile weight as the starting point.</p>
                {setupError ? <p className="setup-error">{setupError}</p> : null}
                <Button
                    variant="contained"
                    onClick={createChart}
                    disabled={isCreating}
                    sx={{ alignSelf: 'start', textTransform: 'none' }}
                >
                    {isCreating ? 'Creating chart...' : 'Create chart'}
                </Button>
            </div>
        );
    }

    if (!user) {
        return <Empty text="Complete your profile to see muscle-growth prediction." />;
    }

    const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
        ? track.initialBodyFatPct
        : user.currentBodyFatPct;
    const required = [user.height, user.wrist, user.ankle, bodyFatPct, user.experienceLevel];
    if (!required.every(Number.isFinite)) return <Empty text="Complete your profile to see muscle-growth prediction." />;
    const initialLBM = calculateCurrentLeanBodyMass(track.initialWeight, bodyFatPct);
    const maxLBM = calculateMaxPossibleMuscleMass(user.height, user.wrist, user.ankle, bodyFatPct);
    let result;
    try {
        result = generateGompertzData({
            initialCurrentLBM: initialLBM,
            maxLBM,
            experienceLevel: user.experienceLevel,
            startDate: track.startDate,
            months,
            stepMonths: 1,
        });
    } catch (error) {
        return <Empty text={error.message} />;
    }
    const points = result.data.map((point, index) => ({
        ...point,
        date: new Date(Date.UTC(new Date(track.startDate).getUTCFullYear(), new Date(track.startDate).getUTCMonth() + index, 1)).toISOString(),
    }));
    const measurements = (track.trackedDatas || [])
        .filter((item) => item.type === 'lbm')
        .filter((item) => monthPosition(item.date, track.startDate) <= months);
    const save = async () => {
        const bodyWeight = Number(input);
        if (!Number.isFinite(bodyWeight) || bodyWeight <= 0) return;
        await addTrackedLBM(track.id, bodyWeight * (1 - user.currentBodyFatPct / 100));
        setInput('');
        onUpdated();
    };
    const revert = async () => {
        const last = (track.trackedDatas || []).filter((item) => item.type === 'lbm').at(-1);
        if (last) {
            await deleteTrackedLBM(track.id, last.id);
            onUpdated();
        }
    };
    return (
        <>
            <p className="initial-value">Initial LBM <b>{initialLBM.toFixed(1)} kg</b></p>
            <MeasurementInputRow
                id={`current-body-weight-${track.id}`}
                label="Current body weight"
                value={input}
                onChange={setInput}
                onSave={save}
                onRevert={revert}
                unit="kg"
                canRevert={(track.trackedDatas || []).some((item) => item.type === 'lbm')}
                saveLabel="Save current body weight"
                revertLabel="Remove last body weight"
            />
            <div className="range-selector">
                {[6, 12, 24, 36, 48].map((value) => (
                    <Button
                        className={months === value ? 'active' : ''}
                        onClick={() => setMonths(value)}
                        key={value}
                        size="small"
                        sx={{
                            minWidth: 'auto',
                            padding: '7px 10px',
                            borderRadius: '8px',
                            color: months === value ? '#fff' : '#475569',
                            backgroundColor: months === value ? '#2563eb' : '#eef2ff',
                            fontSize: 12,
                            fontWeight: 700,
                            lineHeight: 1.2,
                            textTransform: 'none',
                            '&:hover': {
                                backgroundColor: months === value ? '#2563eb' : '#e0e7ff',
                            },
                        }}
                    >
                        {value === 6 ? '6 months' : value === 12 ? '1 year' : `${value / 12} years`}
                    </Button>
                ))}
            </div>
            <SvgLineChart
                points={points}
                measurements={measurements}
                color="#2563eb"
                axisMinimum={points[0]?.value}
            />
            <p className="endpoint">Start: {points[0].value.toFixed(1)} kg | Last: {points.at(-1).value.toFixed(1)} kg</p>
        </>
    );
}

export function FatChart({ track, user, onUpdated }) {
    const [input, setInput] = useState('');
    const [setupError, setSetupError] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
        ? track.initialBodyFatPct
        : user?.currentBodyFatPct;
    const createChart = async () => {
        const bodyWeight = Number(user?.weight);
        if (!Number.isFinite(bodyWeight) || bodyWeight <= 0) {
            setSetupError('Add a valid weight to your profile.');
            return;
        }
        if (!Number.isFinite(bodyFatPct) || bodyFatPct <= 0 || bodyFatPct >= 100) {
            setSetupError('Complete your body-fat profile before creating this chart.');
            return;
        }

        setIsCreating(true);
        setSetupError('');
        try {
            await updateInitialWeight(track.id, bodyWeight, bodyFatPct);
            onUpdated();
        } catch (error) {
            setSetupError(`Unable to create chart: ${error.message}`);
        } finally {
            setIsCreating(false);
        }
    };

    if (!Number.isFinite(track.initialWeight)) {
        return (
            <div className="muscle-setup">
                <p>Use your profile weight as the starting point.</p>
                {setupError ? <p className="setup-error">{setupError}</p> : null}
                <Button
                    variant="contained"
                    onClick={createChart}
                    disabled={isCreating}
                    sx={{ alignSelf: 'start', textTransform: 'none' }}
                >
                    {isCreating ? 'Creating chart...' : 'Create chart'}
                </Button>
            </div>
        );
    }

    const required = [track.initialWeight, bodyFatPct, user?.height, user?.age, user?.activityLevel, user?.dailyCalorieIntake];
    if (!required.every(Number.isFinite)) return <Empty text="Complete your profile to see fat-loss prediction." />;
    let result;
    try {
        result = generateThomasMartinHeymsfieldData({
            initialWeightKg: track.initialWeight,
            currentBodyFatPct: bodyFatPct,
            heightCm: user.height,
            ageYears: user.age,
            isMale: true,
            activityMultiplier: user.activityLevel,
            dailyCalorieIntake: user.dailyCalorieIntake,
            startDate: track.startDate,
            months: 48,
            stepDays: 7,
        });
    } catch (error) {
        return <Empty text={error.message} />;
    }
    const points = result.data.filter((point) => point.fatMassKg > 0).map((point) => ({ ...point, value: point.fatMassKg }));
    const measurements = (track.trackedDatas || [])
        .filter((item) => item.type === 'fatMass');
    const save = async () => {
        const bodyWeight = Number(input);
        if (!Number.isFinite(bodyWeight) || bodyWeight <= 0) return;
        await addTrackedFatMass(track.id, bodyWeight * (user.currentBodyFatPct / 100));
        setInput('');
        onUpdated();
    };
    const revert = async () => {
        const last = (track.trackedDatas || []).filter((item) => item.type === 'fatMass').at(-1);
        if (last) {
            await deleteTrackedFatMass(track.id, last.id);
            onUpdated();
        }
    };
    return (
        <>
            <p className="initial-value">Initial fat mass <b>{(track.initialWeight * bodyFatPct / 100).toFixed(1)} kg</b></p>
            <MeasurementInputRow
                id={`current-body-weight-${track.id}`}
                label="Current body weight"
                value={input}
                onChange={setInput}
                onSave={save}
                onRevert={revert}
                unit="kg"
                canRevert={measurements.length > 0}
                saveLabel="Save current body weight"
                revertLabel="Remove last body weight"
            />
            <SvgLineChart
                points={points}
                measurements={measurements}
                color="#dc2626"
                dateLabelFormat="dayMonth"
                axisMinimum={points.at(-1)?.value}
            />
            <p className="endpoint">Start: {points[0].value.toFixed(1)} kg | Last: {points.at(-1).value.toFixed(1)} kg</p>
        </>
    );
}

function Empty({ text }) {
    return <div className="empty-chart">{text}</div>;
}
