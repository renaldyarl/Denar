import * as SplashScreen from 'expo-splash-screen';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DenarCoin } from '@/components/denar-coin';
import { colors } from '@/theme';

/** Logo width in dp. Keep equal to expo-splash-screen `imageWidth` in app.json. */
const LOGO_SIZE = 176;
const FADE_MS = 400;

/**
 * Loading screen hand-off. The native splash (logo on a flat background) covers app
 * start; once the app is ready this identical JS copy replaces it and fades out.
 * Follows the system Reduce Motion setting (no fade when it is on).
 */
export function SplashOverlay() {
  const [visible, setVisible] = useState(true);
  const started = useRef(false);
  const opacity = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!visible) return null;

  const onLayout = () => {
    if (started.current) return;
    started.current = true;
    SplashScreen.hideAsync().finally(() => {
      opacity.value = withTiming(0, { duration: FADE_MS }, (finished) => {
        if (finished) scheduleOnRN(setVisible, false);
      });
    });
  };

  return (
    <Animated.View
      onLayout={onLayout}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.overlay, fadeStyle]}>
      <DenarCoin size={LOGO_SIZE} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.splash,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
