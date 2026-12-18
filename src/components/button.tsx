import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale, type PressableScaleProps } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { colors, radius, shadows, surfaces, touchTarget, type FontWeight } from '@/theme';

type Variant = 'ink' | 'glass' | 'chrome' | 'field' | 'ghost' | 'outlineOnInk';
type Size = 'sm' | 'md' | 'lg' | 'xl';

type BaseProps = Omit<PressableScaleProps, 'style' | 'children' | 'pressedStyle' | 'scaleTo'> & {
  style?: StyleProp<ViewStyle>;
};

export type ButtonProps = BaseProps & {
  label: string;
  icon?: IconName;
  variant?: Variant;
  size?: Size;
  weight?: FontWeight;
};

const variantStyle: Record<Variant, ViewStyle> = {
  ink: { backgroundColor: colors.ink },
  glass: surfaces.glass,
  chrome: surfaces.chrome,
  field: { backgroundColor: colors.field, borderWidth: 1, borderColor: 'rgba(0, 0, 0, 0.08)' },
  ghost: { backgroundColor: 'transparent' },
  outlineOnInk: { borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)' },
};

/** Chrome keeps its gradient when pressed: the scale alone carries the feedback. */
const variantPressedStyle: Record<Variant, ViewStyle | undefined> = {
  ink: { backgroundColor: colors.inkPressed },
  glass: { backgroundColor: colors.field },
  chrome: undefined,
  field: { backgroundColor: '#FFFFFF' },
  ghost: { backgroundColor: colors.pressOverlay },
  outlineOnInk: { backgroundColor: colors.pressOverlayOnInk },
};

const labelColor: Record<Variant, string> = {
  ink: colors.onInk,
  glass: colors.text,
  chrome: colors.text,
  field: colors.text,
  ghost: colors.textSecondary,
  outlineOnInk: colors.onInk,
};

const sizeStyle: Record<Size, ViewStyle> = {
  sm: { height: touchTarget, paddingHorizontal: 14 },
  md: { height: touchTarget, paddingHorizontal: 16 },
  lg: { height: 46, paddingHorizontal: 16 },
  xl: { height: 56, paddingHorizontal: 24, boxShadow: shadows.cta },
};

export function Button({
  label,
  icon,
  variant = 'ink',
  size = 'md',
  weight,
  style,
  ...rest
}: ButtonProps) {
  const color = labelColor[variant];
  return (
    <PressableScale
      accessibilityRole="button"
      {...rest}
      style={[styles.button, variantStyle[variant], sizeStyle[size], style]}
      pressedStyle={variantPressedStyle[variant]}>
      {icon && <Icon name={icon} size={18} color={color} strokeWidth={2.2} />}
      <ThemedText
        type="label"
        weight={weight ?? (size === 'xl' ? 'bold' : 'semibold')}
        style={[{ color }, size === 'sm' && styles.smallLabel, size === 'xl' && styles.largeLabel]}>
        {label}
      </ThemedText>
    </PressableScale>
  );
}

export type IconButtonProps = BaseProps & {
  icon: IconName;
  accessibilityLabel: string;
  size?: number;
};

/** Round glass button holding a single icon. */
export function IconButton({ icon, size = touchTarget, style, ...rest }: IconButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      {...rest}
      scaleTo={0.92}
      style={[styles.iconButton, surfaces.glass, { width: size, height: size }, style]}
      pressedStyle={styles.iconButtonPressed}>
      <Icon name={icon} size={20} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  smallLabel: {
    fontSize: 13,
  },
  largeLabel: {
    fontSize: 16,
    lineHeight: 20,
  },
  iconButton: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    backgroundColor: colors.field,
  },
});
