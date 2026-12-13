describe('gifted charts platform compatibility', () => {
    afterEach(() => {
        jest.resetModules();
        jest.dontMock('react-native');
        jest.dontMock('react-native-gifted-charts');
    });

    function loadCharts(platform, nativeModules = {}) {
        jest.doMock('react-native', () => ({ Platform: platform, NativeModules: nativeModules }));
        jest.doMock('react-native-gifted-charts', () => ({
            versionAtImport: require('react-native').Platform.constants.reactNativeVersion,
            BarChart: 'bar',
            LineChart: 'line',
            PieChart: 'pie',
        }));

        return require('../shared/components/charts/giftedCharts');
    }

    it('sets the version before loading charts without the app entry', () => {
        const platform = { OS: 'web' };
        const charts = loadCharts(platform);

        expect(platform.constants.reactNativeVersion).toEqual({ major: 0, minor: 81, patch: 5 });
        expect(charts).toMatchObject({ BarChart: 'bar', LineChart: 'line', PieChart: 'pie' });
    });

    it('preserves the native platform constants', () => {
        const constants = { reactNativeVersion: { major: 0, minor: 82, patch: 0 }, other: true };
        const platform = { OS: 'ios', constants };

        loadCharts(platform);

        expect(platform.constants).toBe(constants);
    });
});
