import { buildMuscleTrackUpdate } from '@/screens/track/utils/trackUtils';

describe('buildMuscleTrackUpdate', () => {
    it('sends only initial LBM when completing muscle setup', () => {
        expect(buildMuscleTrackUpdate(45.525)).toEqual({
            initialLBM: 45.525,
        });
    });
});
