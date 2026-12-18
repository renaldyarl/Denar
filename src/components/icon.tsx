import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/** Stroke icons from the Denar mockup, drawn on a 24×24 grid. */
const paths = {
  bell: ['M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z', 'M10 20a2 2 0 0 0 4 0'],
  plus: ['M12 5v14M5 12h14'],
  transfer: ['M7 7h12l-3-3M17 17H5l3 3'],
  calendar: [
    'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z',
    'M3 10h18M8 3v4M16 3v4',
  ],
  repeat: [
    'M17 2l4 4-4 4',
    'M3 11V9a3 3 0 0 1 3-3h15',
    'M7 22l-4-4 4-4',
    'M21 13v2a3 3 0 0 1-3 3H3',
  ],
  arrowUpRight: ['M7 17L17 7M8 7h9v9'],
  arrowDownLeft: ['M17 7L7 17M16 17H7V8'],
  home: ['M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  inbox: [
    'M4 13l2.5-7h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z',
    'M4 13h4.5l1 2.5h5l1-2.5H20',
  ],
  user: ['M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'],
  chevronLeft: ['M15 5l-7 7 7 7'],
  chevronRight: ['M9 5l7 7-7 7'],
  backspace: ['M9 5h11v14H9l-6-7z', 'M12 9l5 6M17 9l-5 6'],
  sliders: [
    'M4 7h9M17 7h3M4 17h3M11 17h9',
    'M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    'M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  ],
  link: [
    'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1',
    'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  ],
  // Account icons.
  bank: ['M3 9.5h18L12 4z', 'M5.5 9.5V17M10 9.5V17M14 9.5V17M18.5 9.5V17', 'M3 20h18'],
  wallet: [
    'M4 7.5V18a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2a2 2 0 0 1 2-2h11v4',
    'M15.5 14.5h1',
  ],
  cash: ['M3 6.5h18v11H3z', 'M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0', 'M6.5 12h.01M17.5 12h.01'],
  card: ['M3 6h18v12H3z', 'M3 10.5h18', 'M7 14.5h3'],
  phone: ['M7 3h10v18H7z', 'M11 17.5h2'],
  coin: ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'],
} as const;

export type IconName = keyof typeof paths;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Solid fill instead of a stroke (the active Beranda tab). */
  filled?: boolean;
};

export function Icon({
  name,
  size = 20,
  color = colors.text,
  strokeWidth = 2,
  filled = false,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {paths[name].map((d) => (
        <Path
          key={d}
          d={d}
          fill={filled ? color : 'none'}
          stroke={filled ? 'none' : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
