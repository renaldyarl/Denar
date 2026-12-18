import { useRef, useState } from 'react';
import {
  Pressable,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { copy } from '@/copy/id';
import { formatMoney } from '@/lib/money';
import { colors, fontFamily } from '@/theme';

const HEIGHT = 130;
const PAD_X = 4;
const PLOT_TOP = 14;
const PLOT_BOTTOM = 110;
const TOOLTIP_HEIGHT = 22;
const LABEL_Y = 126;
const LABEL_DAYS = [1, 5, 10, 15, 20, 25, 30];

type Point = [x: number, y: number];

type AllowanceChartProps = {
  /** Flexible spending per day, day 1 first. */
  spending: number[];
  /** Daily allowance per day, same length as `spending`. */
  allowance: number[];
  accessibilityLabel: string;
};

/** Smooth line through the points (Catmull-Rom spline as cubic Béziers). */
function smoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Daily spending against the daily allowance. Tap a day to see its amount. */
export function AllowanceChart({ spending, allowance, accessibilityLabel }: AllowanceChartProps) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(spending.length - 1);
  const pressX = useRef(Number.NaN);

  const count = spending.length;
  const step = count > 1 ? (width - PAD_X * 2) / (count - 1) : 0;
  const max = Math.max(1, ...spending, ...allowance);
  const x = (i: number) => PAD_X + i * step;
  const y = (value: number) => PLOT_BOTTOM - (value / max) * (PLOT_BOTTOM - PLOT_TOP);
  const clampIndex = (i: number) => Math.min(count - 1, Math.max(0, i));

  const day = selected + 1;
  const amount = formatMoney(spending[selected] ?? 0);
  const tooltipWidth = Math.max(76, amount.length * 7 + 14);
  const pointX = x(selected);
  const pointY = y(spending[selected] ?? 0);
  const tooltipX = Math.min(Math.max(pointX - tooltipWidth / 2, 0), width - tooltipWidth);
  const labelDays = [...LABEL_DAYS.filter((d) => d < count - 2), count];

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  // Read the touch position on press-in: on web, onPress receives the DOM click event,
  // which has no locationX.
  const onPressIn = (event: GestureResponderEvent) => {
    pressX.current = event.nativeEvent.locationX;
  };
  const onPress = () => {
    const index = Math.round((pressX.current - PAD_X) / step);
    if (step > 0 && Number.isFinite(index)) setSelected(clampIndex(index));
  };
  const onAccessibilityAction = (event: AccessibilityActionEvent) => {
    const delta = event.nativeEvent.actionName === 'increment' ? 1 : -1;
    setSelected((current) => clampIndex(current + delta));
  };

  return (
    <Pressable
      onLayout={onLayout}
      onPressIn={onPressIn}
      onPress={onPress}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: copy.beranda.chartPoint(day, amount) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAccessibilityAction}
      style={{ height: HEIGHT }}>
      {width > 0 && count > 0 && (
        <Svg width={width} height={HEIGHT}>
          <Path
            d={allowance.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ')}
            stroke={colors.muted}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            fill="none"
          />
          <Path
            d={smoothPath(spending.map((v, i) => [x(i), y(v)]))}
            stroke={colors.ink}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
          <Line
            x1={pointX}
            y1={TOOLTIP_HEIGHT + 2}
            x2={pointX}
            y2={PLOT_BOTTOM}
            stroke={colors.ink}
            strokeWidth={1}
          />
          <Circle cx={pointX} cy={pointY} r={4.5} fill={colors.ink} stroke="#FFFFFF" strokeWidth={2} />
          <Rect
            x={tooltipX}
            y={2}
            width={tooltipWidth}
            height={TOOLTIP_HEIGHT}
            rx={TOOLTIP_HEIGHT / 2}
            fill={colors.ink}
          />
          <SvgText
            x={tooltipX + tooltipWidth / 2}
            y={17}
            textAnchor="middle"
            fontSize={11}
            fontFamily={fontFamily.bold}
            fill={colors.onInk}>
            {amount}
          </SvgText>
          {labelDays.map((d, i) => (
            <SvgText
              key={d}
              x={x(d - 1)}
              y={LABEL_Y}
              textAnchor={i === 0 ? 'start' : i === labelDays.length - 1 ? 'end' : 'middle'}
              fontSize={11}
              fontFamily={fontFamily.regular}
              fill={colors.textSecondary}>
              {d}
            </SvgText>
          ))}
        </Svg>
      )}
    </Pressable>
  );
}
