export function MeasurementChart({ chart }) {
    const series = chart.trackDataSeries || [];
    const trackedDatas = chart.trackedDatas || [];

    if (!trackedDatas.length) {
        return <div className="empty-chart">No measurements yet.</div>;
    }

    return (
        <div className="measurement-series-list">
            {series.map((item) => {
                const values = trackedDatas.filter((measurement) => measurement.type === item.type);
                const maxValue = Math.max(...values.map((measurement) => measurement.value), 1);
                return (
                    <section className="measurement-series" key={item.id}>
                        <div className="measurement-series-label">
                            <i style={{ backgroundColor: item.color }} />
                            {item.type}
                        </div>
                        <div className="measurement-bars">
                            {values.map((measurement) => (
                                <div
                                    className="measurement-bar"
                                    key={measurement.id}
                                    title={`${measurement.date.slice(0, 10)}: ${measurement.value}`}
                                    style={{
                                        height: `${Math.max(4, (measurement.value / maxValue) * 100)}%`,
                                        backgroundColor: item.color,
                                    }}
                                />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
