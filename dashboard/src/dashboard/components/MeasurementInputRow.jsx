import IconButton from '@mui/material/IconButton';

export function MeasurementInputRow({
    id,
    label,
    value,
    onChange,
    unit,
    onSave,
    onRevert,
    canRevert,
    saveLabel,
    revertLabel,
    color,
    colorLabel,
    onColorChange,
}) {
    return (
        <div className="measurement-control">
            <label htmlFor={id}>{label}</label>
            <div className="measurement-input-row">
                <input
                    id={id}
                    aria-label={label}
                    inputMode="decimal"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                />
                {unit ? <span className="measurement-unit">{unit}</span> : null}
                {onColorChange ? (
                    <input
                        className="measurement-color"
                        aria-label={colorLabel}
                        type="color"
                        value={color}
                        onChange={(event) => onColorChange(event.target.value)}
                    />
                ) : null}
                <IconButton
                    onClick={onSave}
                    aria-label={saveLabel}
                    sx={{
                        width: 40,
                        height: 40,
                        padding: 0,
                        borderRadius: '8px',
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        '&:hover': { backgroundColor: '#1d4ed8' },
                    }}
                >
                    ✓
                </IconButton>
                <IconButton
                    onClick={onRevert}
                    disabled={!canRevert}
                    aria-label={revertLabel}
                    sx={{
                        width: 40,
                        height: 40,
                        padding: 0,
                        borderRadius: '8px',
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        '&:hover': { backgroundColor: '#1d4ed8' },
                        '&.Mui-disabled': {
                            opacity: 1,
                            backgroundColor: '#94a3b8',
                            color: '#fff',
                        },
                    }}
                >
                    <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M9 14 4 9l5-5" />
                        <path d="M4 9h10a5 5 0 0 1 0 10h-2" />
                    </svg>
                </IconButton>
            </div>
        </div>
    );
}
