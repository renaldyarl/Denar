import { StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { copy } from '@/copy/id';
import { touchTarget } from '@/theme';

type SheetHeaderProps = {
  title: string;
  onBack: () => void;
};

/** Top bar of a modal screen: back button and a centered title. */
export function SheetHeader({ title, onBack }: SheetHeaderProps) {
  return (
    <View style={styles.header}>
      <IconButton icon="chevronLeft" accessibilityLabel={copy.common.back} onPress={onBack} />
      <ThemedText type="heading" accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </ThemedText>
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  spacer: {
    width: touchTarget,
  },
});
