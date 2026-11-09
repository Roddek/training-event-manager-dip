function GetTracks({ models }) {
    return async function getTracks() {
        const tracks = await models.Track.find().sort({ _id: 1 });
        return Promise.all(
            tracks.map(async (track) => ({
                id: track._id.toString(),
                chartType: track.chartType,
                initialLBM: track.initialLBM,
                startDate: track.startDate ? track.startDate.toISOString() : null,
                trackedLBMs: await models.TrackedLBM.find({ trackId: track._id })
                    .sort({ date: 1 })
                    .then((measurements) =>
                        measurements.map((measurement) => ({
                            id: measurement._id.toString(),
                            lbm: measurement.lbm,
                            date: measurement.date.toISOString(),
                        })),
                    ),
                trackedFatMasses: await models.TrackedFatMass.find({ trackId: track._id })
                    .sort({ date: 1 })
                    .then((measurements) =>
                        measurements.map((measurement) => ({
                            id: measurement._id.toString(),
                            fatMassKg: measurement.fatMassKg,
                            date: measurement.date.toISOString(),
                        })),
                    ),
            })),
        );
    };
}

module.exports = GetTracks;
