import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { colors, radius } from '@/theme';

export const accountIcons = [
  'bank',
  'wallet',
  'cash',
  'card',
  'phone',
  'coin',
] as const satisfies readonly IconName[];
export type AccountIcon = (typeof accountIcons)[number];

export function isAccountIcon(value: string): value is AccountIcon {
  return (accountIcons as readonly string[]).includes(value);
}

type AccountAvatarProps = {
  color: string;
  icon: string;
  size?: number;
  /** Archived accounts are drawn faded. */
  muted?: boolean;
};

/** The account's icon, white on a circle of its color. */
export function AccountAvatar({ color, icon, size = 40, muted = false }: AccountAvatarProps) {
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, backgroundColor: color },
        muted && styles.muted,
      ]}>
      <Icon name={isAccountIcon(icon) ? icon : 'wallet'} size={size * 0.45} color={colors.onInk} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: {
    opacity: 0.45,
  },
});
