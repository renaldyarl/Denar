import Svg, { Circle, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';

import { fontFamily } from '@/theme';

/**
 * The Denar logo: a silver coin stamped with "D". No drop shadow, so it matches
 * assets/images/splash-icon.png (rendered from this drawing) pixel for pixel.
 */
export function DenarCoin({ size = 176 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 176 176">
      <Defs>
        <LinearGradient id="denar-rim" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.3" stopColor="#C9C9C9" />
          <Stop offset="0.52" stopColor="#F4F4F4" />
          <Stop offset="0.78" stopColor="#A3A3A3" />
          <Stop offset="1" stopColor="#E8E8E8" />
        </LinearGradient>
        <LinearGradient id="denar-face" x1="1" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7F7F7" />
          <Stop offset="0.35" stopColor="#BDBDBD" />
          <Stop offset="0.6" stopColor="#EFEFEF" />
          <Stop offset="1" stopColor="#B0B0B0" />
        </LinearGradient>
      </Defs>
      <Circle cx={88} cy={88} r={84} fill="url(#denar-rim)" />
      <Circle
        cx={88}
        cy={88}
        r={77}
        fill="none"
        stroke="#8C8C8C"
        strokeWidth={1.5}
        strokeDasharray="2 4"
        opacity={0.7}
      />
      <Circle cx={88} cy={88} r={68} fill="url(#denar-face)" />
      {/* Shadow, highlight, then face: an embossed letter. */}
      <Letter x={89.5} y={111.5} fill="#4A4A4A" />
      <Letter x={86.5} y={108.5} fill="#FFFFFF" />
      <Letter x={88} y={110} fill="#8A8A8A" />
    </Svg>
  );
}

function Letter({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <SvgText
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily={fontFamily.extrabold}
      fontSize={66}
      fill={fill}>
      D
    </SvgText>
  );
}
