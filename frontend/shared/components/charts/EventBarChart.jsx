import React, { useMemo } from 'react';
import { BarChart } from '@/shared/components/charts/giftedCharts';
import { Colors, Fonts } from '@/shared/constants/theme';

const Y_AXIS_LABEL_WIDTH = 35;

export function EventBarChart({ data, width, height, parentWidth = width }) {
    const { barWidth, spacing, yAxisMax } = useMemo(() => {
        const plotWidth = Math.max(width - 35, 0);
        const sectionWidth = data.length > 0 ? plotWidth / data.length : 0;

        return {
            barWidth: sectionWidth * 0.6,
            spacing: sectionWidth * 0.4,
            yAxisMax: Math.max(...data.map(({ value }) => value), 1),
        };
    }, [data, width]);

    return (
        <BarChart
            data={data}
            width={width}
            height={height}
            parentWidth={parentWidth}
            noOfSections={yAxisMax}
            maxValue={yAxisMax}
            yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
            xAxisLength={Math.max(width - Y_AXIS_LABEL_WIDTH, 0)}
            barWidth={barWidth}
            spacing={spacing}
            initialSpacing={5}
            endSpacing={spacing}
            frontColor={Colors.currentDay}
            barBorderRadius={4}
            xAxisColor={Colors.subtitle}
            yAxisColor={Colors.subtitle}
            rulesColor="rgba(191, 219, 254, 0.5)"
            yAxisTextStyle={{ color: Colors.subtitle, fontFamily: Fonts.sans, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: Colors.subtitle, fontFamily: Fonts.sans, fontSize: 10 }}
            xAxisLabelsHeight={20}
            showValuesAsTopLabel={false}
            isAnimated
        />
    );
}
