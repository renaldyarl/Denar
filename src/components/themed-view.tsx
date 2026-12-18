import { View, type ViewProps } from 'react-native';

import { surfaces, type Surface } from '@/theme';

export type ThemedViewProps = ViewProps & {
  surface?: Surface;
};

export function ThemedView({ style, surface, ...rest }: ThemedViewProps) {
  return <View style={[surface && surfaces[surface], style]} {...rest} />;
}
