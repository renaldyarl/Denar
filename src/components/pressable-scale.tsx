import { useState } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Quick press-in, gentle spring back. Both follow the system Reduce Motion setting. */
const PRESS_IN = { duration: 90 };
const RELEASE = { damping: 14, stiffness: 320, mass: 0.6 };

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Merged over `style` while the finger is down. */
  pressedStyle?: StyleProp<ViewStyle>;
  /** Scale while pressed. Smaller targets take a deeper press. */
  scaleTo?: number;
};

/**
 * Touch feedback for every tappable surface: shrinks slightly while pressed and
 * swaps in `pressedStyle`. The touch-screen stand-in for hover.
 */
export function PressableScale({
  style,
  pressedStyle,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = (event: GestureResponderEvent) => {
    scale.value = withTiming(scaleTo, PRESS_IN);
    setPressed(true);
    onPressIn?.(event);
  };
  const handlePressOut = (event: GestureResponderEvent) => {
    scale.value = withSpring(1, RELEASE);
    setPressed(false);
    onPressOut?.(event);
  };

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, pressed && pressedStyle, animatedStyle]}
    />
  );
}
