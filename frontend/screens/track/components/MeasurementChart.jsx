import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ColorPicker, { HueSlider, Panel1 } from 'reanimated-color-picker';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import DropdownSelect from '@/shared/components/DropdownSelect';
import { Colors, Fonts } from '@/shared/constants/theme';
import { FieldWithLabel } from '@/shared/components/ui/FieldWithLabel';
import { MEASUREMENT_TYPES } from '../constants/trackConstants';

const styles = StyleSheet.create({
    addButton: { alignItems: 'center', alignSelf: 'flex-start', height: 28, justifyContent: 'center', width: 28 },
    chart: { marginTop: 4 },
    chartTooltip: { alignSelf: 'center', backgroundColor: Colors.card, borderColor: Colors.inputBorder, borderRadius: 8, borderWidth: 1, marginTop: 6, paddingHorizontal: 10, paddingVertical: 6 },
    checkbox: { alignItems: 'center', borderColor: Colors.inputBorder, borderRadius: 4, borderWidth: 1, height: 18, justifyContent: 'center', width: 18 },
    checkboxRow: { alignItems: 'center', flexDirection: 'row', gap: 8, marginBottom: 12, marginTop: 10 },
    colorButton: { borderRadius: 10, height: 20, width: 20 },
    inputRow: { alignItems: 'flex-end', flexDirection: 'row', gap: 8, marginBottom: 8 },
    modal: { backgroundColor: Colors.card, borderRadius: 20, maxWidth: 420, padding: 24, width: '90%' },
    modalActions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', marginTop: 14 },
    modalBackdrop: { alignItems: 'center', backgroundColor: 'rgba(15, 23, 42, 0.28)', flex: 1, justifyContent: 'center' },
    modalTitle: { color: Colors.title, fontSize: 18, fontWeight: '800', marginBottom: 16, textAlign: 'center' },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 8 },
    legendItem: { alignItems: 'center', flexDirection: 'row', gap: 6 },
    legendText: { color: Colors.subtitle, fontFamily: Fonts.sans, fontSize: 12 },
});

function regression(points) {
    if (points.length < 2) return null;
    const meanX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
    const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
    const denominator = points.reduce((sum, point) => sum + (point.x - meanX) ** 2, 0);
    const slope = denominator
        ? points.reduce((sum, point) => sum + (point.x - meanX) * (point.y - meanY), 0) / denominator
        : 0;
    return { slope, intercept: meanY - slope * meanX };
}

function ModalFrame({ children, onClose }) {
    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.modalBackdrop} onPress={onClose}>
                <Pressable style={styles.modal} onPress={() => {}}>
                    {children}
                </Pressable>
            </Pressable>
        </Modal>
    );
}

function MeasurementTypeModal({ visible, selectedTypes, onSelect, onClose }) {
    if (!visible) return null;
    return (
        <ModalFrame onClose={onClose}>
            <DropdownSelect
                initialItems={MEASUREMENT_TYPES
                    .filter((item) => !selectedTypes.includes(item.key))
                    .map((item) => ({ name: item.label, value: item.key }))}
                placeholder="Select measurement type"
                onSelect={(item) => {
                    if (item?.value) onSelect(item.value);
                }}
                readOnly
                searchable={false}
                allowDelete={false}
                showColorDot={false}
            />
        </ModalFrame>
    );
}

function ColorModal({ visible, color, onCancel, onConfirm }) {
    const [draftColor, setDraftColor] = useState(color);

    React.useEffect(() => {
        if (visible) setDraftColor(color);
    }, [color, visible]);

    if (!visible) return null;
    return (
        <ModalFrame onClose={onCancel}>
            <Text style={styles.modalTitle}>Chart color</Text>
            <ColorPicker
                value={draftColor}
                onCompleteJS={(result) => setDraftColor(result.hex)}
                style={{ gap: 10 }}
            >
                <Panel1 style={{ height: 130, borderRadius: 10 }} />
                <HueSlider style={{ borderRadius: 10, height: 14 }} />
            </ColorPicker>
            <View style={styles.modalActions}>
                <Pressable onPress={onCancel}>
                    <Text style={{ color: Colors.subtitle, padding: 10 }}>Cancel</Text>
                </Pressable>
                <Pressable
                    onPress={() => onConfirm(draftColor)}
                    style={{ backgroundColor: Colors.buttonPrimary, borderRadius: 8, padding: 10 }}
                >
                    <Text style={{ color: Colors.white, fontWeight: '700' }}>OK</Text>
                </Pressable>
            </View>
        </ModalFrame>
    );
}

export function MeasurementChart({
    track,
    openModal,
    onOpenModal,
    onCloseModal,
    selectedTypes = [],
    onAddType,
    onSaveMeasurement,
    onUpdateColor,
}) {
    const [showTrend, setShowTrend] = useState(true);
    const [values, setValues] = useState({});
    const [colorModalVisible, setColorModalVisible] = useState(false);
    const [colorModalType, setColorModalType] = useState(null);
    const [selectedMeasurement, setSelectedMeasurement] = useState(null);
    const trackedData = useMemo(
        () => (track.trackedDatas || []).filter((item) =>
            MEASUREMENT_TYPES.some((type) => type.key === item.type),
        ),
        [track.trackedDatas],
    );
    const persistedTypes = useMemo(
        () => [...new Set(trackedData.map((item) => item.type))],
        [trackedData],
    );
    const types = [...new Set([...persistedTypes, ...selectedTypes])];
    const colorsById = useMemo(
        () => new Map((track.trackColors || []).map((item) => [item.id, item.color])),
        [track.trackColors],
    );
    const colorForType = (type) => {
        const latest = [...trackedData].reverse().find((item) => item.type === type);
        return colorsById.get(latest?.colorId) || Colors.currentDay;
    };
    const dates = useMemo(
        () => [...new Set(trackedData.map((item) => item.date.slice(0, 10)))].sort(),
        [trackedData],
    );
    const maxValue = Math.max(...trackedData.map((item) => item.value), 1);
    const width = 340;
    const height = 235;
    const left = 34;
    const bottom = 40;
    const dateSlotWidth = dates.length > 4 ? 68 : (width - left - 8) / Math.max(dates.length, 1);
    const chartWidth = dates.length > 4 ? left + 8 + dateSlotWidth * dates.length : width;
    const plotWidth = chartWidth - left - 8;
    const plotHeight = height - bottom - 8;
    const groups = dates.map((date) => trackedData.filter((item) => item.date.slice(0, 10) === date));
    const barWidth = Math.max(10, Math.min(28, plotWidth / Math.max(dates.length * Math.max(types.length, 1) * 1.5, 1)));
    const yAxisTicks = [0, 0.25, 0.5, 0.75, 1];
    const formatValue = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);

    const setTypeValue = (type, value) => setValues((previous) => ({ ...previous, [type]: value }));
    const saveValue = (type) => {
        const value = Number(values[type]);
        const definition = MEASUREMENT_TYPES.find((item) => item.key === type);
        if (!Number.isFinite(value) || value < 0 || (definition?.unit === '%' && value > 100)) return;
        onSaveMeasurement(
            {
                type,
                value,
                colorId: trackedData.find((item) => item.type === type)?.colorId || null,
            },
            () => setValues((previous) => ({ ...previous, [type]: '' })),
        );
    };

    return (
        <>
            <View>
                <View style={styles.checkboxRow}>
                    <Pressable
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: showTrend }}
                        onPress={() => setShowTrend((value) => !value)}
                        style={styles.checkbox}
                    >
                        {showTrend ? <Ionicons name="checkmark" size={15} color={Colors.buttonPrimary} /> : null}
                    </Pressable>
                    <Text style={styles.legendText}>Show trend line</Text>
                </View>
                {types.map((type) => {
                    const definition = MEASUREMENT_TYPES.find((item) => item.key === type);
                    return (
                        <View key={type}>
                            <Text style={styles.legendText}>{definition?.label || type}</Text>
                            <View style={styles.inputRow}>
                            <FieldWithLabel
                                value={values[type] || ''}
                                onChangeText={(value) => setTypeValue(type, value)}
                                keyboardType="decimal-pad"
                                unitLabel={definition?.unit}
                                containerStyle={{ marginBottom: 0 }}
                            />
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Choose color for ${definition?.label || type}`}
                                onPress={() => {
                                    setColorModalType(type);
                                    setColorModalVisible(true);
                                }}
                                style={[styles.colorButton, { backgroundColor: colorForType(type) }]}
                            />
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Cancel ${definition?.label || type} value`}
                                onPress={() => setTypeValue(type, '')}
                                style={styles.addButton}
                            >
                                <Ionicons name="return-up-back" size={22} color={Colors.subtitle} />
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Save ${definition?.label || type} value`}
                                onPress={() => saveValue(type)}
                                style={[styles.addButton, { backgroundColor: Colors.buttonPrimary, borderRadius: 8 }]}
                            >
                                <Ionicons name="checkmark" size={22} color={Colors.white} />
                            </Pressable>
                            </View>
                        </View>
                    );
                })}
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Add another measurement"
                    onPress={onOpenModal}
                    style={styles.addButton}
                >
                    <Ionicons name="add" size={22} color={Colors.buttonPrimary} />
                </Pressable>
                {dates.length ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={dates.length > 4} style={styles.chart}>
                        <Svg width={chartWidth} height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
                        {yAxisTicks.map((tick) => {
                            const y = plotHeight - tick * (plotHeight - 12);
                            return (
                                <React.Fragment key={`y-axis-${tick}`}>
                                    <Line x1={left} y1={y} x2={chartWidth - 8} y2={y} stroke={Colors.inputBorder} strokeDasharray="2 3" />
                                    <SvgText x={left - 5} y={y + 3} fill={Colors.subtitle} fontSize="9" textAnchor="end">
                                        {formatValue(maxValue * tick)}
                                    </SvgText>
                                </React.Fragment>
                            );
                        })}
                        <Line x1={left} y1={plotHeight} x2={chartWidth - 8} y2={plotHeight} stroke={Colors.subtitle} />
                        {groups.map((group, dateIndex) => group.map((measurement, indexInDate) => {
                            const typeIndex = types.indexOf(measurement.type);
                            const x = left + (dateIndex + 0.5) * plotWidth / dates.length
                                + (indexInDate - (group.length - 1) / 2) * (barWidth + 3);
                            const barHeight = measurement.value / maxValue * (plotHeight - 12);
                            return (
                                <Rect
                                    key={measurement.id}
                                    x={x - barWidth / 2}
                                    y={plotHeight - barHeight}
                                    width={barWidth}
                                    height={barHeight}
                                    rx="3"
                                    fill={colorForType(measurement.type)}
                                    opacity={typeIndex === -1 ? 0 : 1}
                                    onPress={() => setSelectedMeasurement(measurement)}
                                />
                            );
                        }))}
                        {dates.map((date, index) => (
                            <SvgText
                                key={date}
                                x={left + (index + 0.5) * plotWidth / dates.length}
                                y={height - 19}
                                fill={Colors.subtitle}
                                fontSize="9"
                                textAnchor="middle"
                            >
                                {`${date.slice(5, 7)}. ${date.slice(8, 10)}.`}
                            </SvgText>
                        ))}
                        <SvgText x={left} y={height - 3} fill={Colors.subtitle} fontSize="9" textAnchor="start">
                            {dates[0].slice(0, 4)}
                        </SvgText>
                        <SvgText x={chartWidth - 8} y={height - 3} fill={Colors.subtitle} fontSize="9" textAnchor="end">
                            {dates[dates.length - 1].slice(0, 4)}
                        </SvgText>
                        {showTrend && types.map((type) => {
                            const points = trackedData
                                .filter((item) => item.type === type)
                                .map((item) => ({ x: dates.indexOf(item.date.slice(0, 10)), y: item.value }));
                            const trend = regression(points);
                            if (!trend || !points.length) return null;
                            const y1 = plotHeight - (trend.intercept / maxValue) * (plotHeight - 12);
                            const y2 = plotHeight - ((trend.intercept + trend.slope * (dates.length - 1)) / maxValue) * (plotHeight - 12);
                            return (
                                <Line
                                    key={`trend-${type}`}
                                    x1={left + plotWidth / dates.length / 2}
                                    y1={y1}
                                    x2={left + plotWidth - plotWidth / dates.length / 2}
                                    y2={y2}
                                    stroke={colorForType(type)}
                                    strokeDasharray="5 4"
                                    strokeWidth="2"
                                />
                            );
                        })}
                    </Svg>
                    </ScrollView>
                ) : (
                    <Text style={{ color: Colors.subtitle, paddingVertical: 28, textAlign: 'center' }}>
                        No saved measurements yet.
                    </Text>
                )}
                {selectedMeasurement ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Close measurement details"
                        onPress={() => setSelectedMeasurement(null)}
                        style={styles.chartTooltip}
                    >
                        <Text style={styles.legendText}>
                            {selectedMeasurement.date.slice(0, 4)}. {selectedMeasurement.date.slice(5, 7)}. {selectedMeasurement.date.slice(8, 10)}. - {formatValue(selectedMeasurement.value)}{MEASUREMENT_TYPES.find((item) => item.key === selectedMeasurement.type)?.unit || ''}
                        </Text>
                    </Pressable>
                ) : null}
            </View>
            <MeasurementTypeModal
                visible={openModal}
                selectedTypes={types}
                onClose={onCloseModal}
                onSelect={(type) => {
                    onAddType?.(type);
                    onCloseModal();
                }}
            />
            <ColorModal
                visible={colorModalVisible}
                color={colorForType(colorModalType)}
                onCancel={() => {
                    setColorModalVisible(false);
                    setColorModalType(null);
                }}
                onConfirm={(nextColor) => {
                    setColorModalVisible(false);
                    onUpdateColor(
                        colorModalType,
                        nextColor,
                        trackedData.find((item) => item.type === colorModalType)?.colorId,
                    );
                    setColorModalType(null);
                }}
            />
        </>
    );
}
