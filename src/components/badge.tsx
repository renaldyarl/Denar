import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { colors, radius } from '@/theme';

type BadgeProps = {
  label: string;
  /** `ink`: dark pill for counts and status. `soft`: light pill for a period or filter. */
  variant?: 'ink' | 'soft';
};

export function Badge({ label, variant = 'ink' }: BadgeProps) {
  const ink = variant === 'ink';
  return (
    <View style={[styles.base, ink ? styles.ink : styles.soft]}>
      <ThemedText type="small" weight={ink ? 'bold' : 'semibold'} tone={ink ? 'inverse' : 'heading'}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
  },
  ink: {
    backgroundColor: colors.ink,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  soft: {
    backgroundColor: colors.field,
    borderWidth: 1,
    borderColor: colors.hairline,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
