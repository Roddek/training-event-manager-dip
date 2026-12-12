import { buildBodyCompositionTrackUpdate } from '@/screens/track/utils/trackUtils';

describe('buildBodyCompositionTrackUpdate', () => {
    it('sends the profile body weight when completing chart setup', () => {
        expect(buildBodyCompositionTrackUpdate(75.2, 22.4)).toEqual({
            initialWeight: 75.2,
            initialBodyFatPct: 22.4,
        });
    });
});
