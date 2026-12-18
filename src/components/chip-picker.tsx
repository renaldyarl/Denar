import { ScrollView, StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { colors, radius, shadows, touchTarget } from '@/theme';

type ChipOption = { id: string; name: string };

type ChipPickerProps = {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (id: string) => void;
};

/** A labelled, horizontally scrolling row of single-select chips. */
export function ChipPicker({ label, options, value, onChange }: ChipPickerProps) {
  return (
    <View>
      <ThemedText type="caption" weight="semibold" tone="secondary">
        {label}
      </ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={styles.scroller}
        contentContainerStyle={styles.row}>
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <PressableScale
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.id)}
              scaleTo={0.95}
              style={[styles.chip, selected ? styles.selected : styles.idle]}
              pressedStyle={selected ? styles.selectedPressed : styles.idlePressed}>
              <ThemedText type="label" tone={selected ? 'inverse' : 'primary'}>
                {option.name}
              </ThemedText>
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroller: {
    marginTop: 8,
    // Let chip shadows show past the scroller's edge.
    overflow: 'visible',
  },
  row: {
    gap: 8,
    paddingBottom: 2,
  },
  chip: {
    height: touchTarget,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  idle: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderColor: colors.glassBorder,
    boxShadow: shadows.chip,
  },
  selectedPressed: {
    backgroundColor: colors.inkPressed,
    borderColor: colors.inkPressed,
  },
  idlePressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
});
