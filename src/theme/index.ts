/**
 * Denar design tokens: light, monochrome, frosted glass with a silver accent.
 * Values come from the Denar mockup (Beranda, Catat, Kalender, Inbox, Pembuka).
 *
 * Android has no reliable backdrop blur, so "glass" is a semi-opaque white surface.
 */
import type { ViewStyle } from 'react-native';

export const colors = {
  text: '#111111',
  textSecondary: '#555555',
  /** Below 4.5:1 on glass: use only for large text (≥ 18.66 px bold) and icons. */
  textTertiary: '#6E6E6E',
  textHeading: '#333333',
  ink: '#151515',
  onInk: '#FFFFFF',
  onInkSecondary: '#BDBDBD',
  alertText: '#B3261E',
  alertDot: '#C62828',
  /** Lighter than ink so the inverse "over allowance" pill keeps a visible dot. */
  alertDotOnInk: '#FF6B6B',
  muted: '#9A9A9A',
  settled: '#C4C4C4',
  track: 'rgba(0, 0, 0, 0.08)',
  hairline: 'rgba(0, 0, 0, 0.06)',
  glass: 'rgba(255, 255, 255, 0.62)',
  glassBorder: 'rgba(255, 255, 255, 0.95)',
  raised: 'rgba(255, 255, 255, 0.9)',
  field: 'rgba(255, 255, 255, 0.85)',
  /** Pressed states: ink lifts toward grey, light surfaces dim slightly. */
  inkPressed: '#2B2B2B',
  pressOverlay: 'rgba(0, 0, 0, 0.05)',
  pressOverlayOnInk: 'rgba(255, 255, 255, 0.1)',
  /** Flat fallback behind the screen gradient (modal and stack backgrounds). */
  background: '#E6E6E4',
  /** Native splash background. Keep equal to expo-splash-screen `backgroundColor` in app.json. */
  splash: '#ECECEA',
  /**
   * Account colors the user picks from. Muted so they sit in the monochrome UI; each keeps
   * at least 4.5:1 against a white icon.
   */
  account: ['#151515', '#56606B', '#33695B', '#7D5C25', '#6B4670', '#9C3F35'] as const,
} as const;

export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export type FontWeight = keyof typeof fontFamily;

export const radius = {
  card: 26,
  panel: 24,
  tile: 22,
  row: 20,
  key: 16,
  pill: 999,
} as const;

/** Minimum touch target in dp. */
export const touchTarget = 44;

/** Floating bottom nav pill. `clearance` is the scroll padding that keeps content above it. */
export const tabBar = {
  height: 66,
  bottom: 22,
  side: 32,
  clearance: 120,
} as const;

/** Page padding around screen content. */
export const pagePadding = 20;

export const gradients = {
  screen:
    'radial-gradient(60% 40% at 15% 8%, #FFFFFF 0%, rgba(255, 255, 255, 0) 70%), ' +
    'radial-gradient(55% 35% at 95% 40%, #FBFBFB 0%, rgba(251, 251, 251, 0) 70%), ' +
    'radial-gradient(70% 45% at 0% 88%, #F6F6F6 0%, rgba(246, 246, 246, 0) 70%), ' +
    'linear-gradient(180deg, #ECECEA 0%, #E2E2E0 100%)',
  chrome:
    'linear-gradient(135deg, #FFFFFF 0%, #C9C9C9 30%, #F5F5F5 52%, #A8A8A8 78%, #EDEDED 100%)',
  navPill: 'linear-gradient(180deg, rgba(250, 250, 250, 0.94) 0%, rgba(220, 220, 220, 0.94) 100%)',
  bottomFade:
    'linear-gradient(180deg, rgba(228, 228, 226, 0) 0%, rgba(228, 228, 226, 0.92) 55%, #E3E3E1 100%)',
} as const;

export const shadows = {
  glass: 'inset 0 1px 0 #FFFFFF, 0 10px 30px rgba(20, 20, 20, 0.06)',
  raised: '0 2px 8px rgba(0, 0, 0, 0.08)',
  segment: '0 2px 10px rgba(0, 0, 0, 0.1)',
  chip: '0 4px 12px rgba(0, 0, 0, 0.05)',
  key: '0 4px 12px rgba(0, 0, 0, 0.04)',
  chrome: 'inset 0 1px 1px #FFFFFF, 0 6px 16px rgba(0, 0, 0, 0.2)',
  avatar: 'inset 0 1px 1px #FFFFFF, 0 4px 10px rgba(0, 0, 0, 0.12)',
  navPill: 'inset 0 1px 0 #FFFFFF, 0 14px 34px rgba(0, 0, 0, 0.16)',
  cta: '0 10px 24px rgba(0, 0, 0, 0.2)',
  inkCard: '0 14px 30px rgba(0, 0, 0, 0.22)',
} as const;

export const surfaces = {
  glass: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    boxShadow: shadows.glass,
  },
  ink: {
    backgroundColor: colors.ink,
    boxShadow: shadows.inkCard,
  },
  chrome: {
    backgroundImage: gradients.chrome,
  },
  /** White circle that holds a row's leading icon or date. */
  raised: {
    backgroundColor: colors.raised,
    boxShadow: shadows.raised,
  },
} satisfies Record<string, ViewStyle>;

export type Surface = keyof typeof surfaces;
