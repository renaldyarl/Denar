import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fontFamily, type FontWeight } from '@/theme';

type TextType = 'hero' | 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'small';

type Tone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'heading'
  | 'inverse'
  | 'inverseSecondary'
  | 'alert';

export type ThemedTextProps = TextProps & {
  type?: TextType;
  /** Overrides the type's default weight. Maps to a font file, never to `fontWeight`. */
  weight?: FontWeight;
  tone?: Tone;
};

const defaultWeight: Record<TextType, FontWeight> = {
  hero: 'extrabold',
  display: 'extrabold',
  title: 'extrabold',
  heading: 'bold',
  body: 'bold',
  label: 'semibold',
  caption: 'regular',
  small: 'regular',
};

const toneColor: Record<Tone, string> = {
  primary: colors.text,
  secondary: colors.textSecondary,
  tertiary: colors.textTertiary,
  heading: colors.textHeading,
  inverse: colors.onInk,
  inverseSecondary: colors.onInkSecondary,
  alert: colors.alertText,
};

export function ThemedText({
  style,
  type = 'caption',
  weight,
  tone = 'primary',
  ...rest
}: ThemedTextProps) {
  return (
    <Text
      style={[
        styles.base,
        styles[type],
        { color: toneColor[tone], fontFamily: fontFamily[weight ?? defaultWeight[type]] },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
  /** Today's allowance: the largest number on Beranda. */
  hero: {
    fontSize: 46,
    lineHeight: 50,
    letterSpacing: -1.4,
  },
  display: {
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.3,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  heading: {
    fontSize: 17,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
  small: {
    fontSize: 12,
    lineHeight: 16,
  },
});
