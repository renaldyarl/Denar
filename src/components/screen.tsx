import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gradients, pagePadding, tabBar } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** False for fixed layouts that fill the screen (Pembuka). */
  scroll?: boolean;
  /** Leaves room for the floating nav pill at the bottom. */
  withTabBar?: boolean;
  /** Space above the content, below the status bar. */
  top?: number;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Full-screen page on the Denar background, inset for the status bar and nav bar. */
export function Screen({
  children,
  scroll = true,
  withTabBar = false,
  top = pagePadding,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: insets.top + top,
    paddingBottom: insets.bottom + (withTabBar ? tabBar.clearance : pagePadding),
    paddingLeft: insets.left + pagePadding,
    paddingRight: insets.right + pagePadding,
  };

  return (
    <View style={styles.root}>
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, padding, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.content, padding, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundImage: gradients.screen,
  },
  fill: {
    flex: 1,
  },
  content: {
    gap: 16,
  },
});
