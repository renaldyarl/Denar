import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { colors, radius, surfaces } from '@/theme';

type ListRowProps = {
  leading: ReactNode;
  title: string;
  subtitle?: ReactNode;
  trailing?: ReactNode;
};

/** Leading circle, title with subtitle, and an optional trailing slot. No surface of its own. */
export function ListRow({ leading, title, subtitle, trailing }: ListRowProps) {
  return (
    <View style={styles.row}>
      {leading}
      <View style={styles.middle}>
        <ThemedText type="body" numberOfLines={1}>
          {title}
        </ThemedText>
        {subtitle != null && (
          <ThemedText type="small" tone="secondary" style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </ThemedText>
        )}
      </View>
      {trailing}
    </View>
  );
}

type RowLeadingProps = ViewProps & {
  size?: number;
  /** Red ring for items that need attention. */
  alert?: boolean;
};

/** White circle at the start of a row: an icon, a date, or app initials. */
export function RowLeading({ size = 40, alert = false, style, ...rest }: RowLeadingProps) {
  return (
    <View
      style={[
        styles.leading,
        surfaces.raised,
        { width: size, height: size },
        alert && styles.leadingAlert,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    marginTop: 2,
  },
  leading: {
    // Not `flex: 0`: react-native-web turns that into `flex: 0 1 0%`, which collapses the circle.
    flexShrink: 0,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadingAlert: {
    borderWidth: 1.5,
    borderColor: colors.alertDot,
    boxShadow: 'none',
  },
});
