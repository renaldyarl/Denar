import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { colors, fontFamily, radius, touchTarget } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style' | 'accessibilityLabel'> & {
  label: string;
  /** Shown before the input, such as "Rp". */
  prefix?: string;
  hint?: string;
  error?: string;
  /** Large bold text, for amounts. */
  large?: boolean;
};

/** Labelled single-line input on a white field, with an optional hint or error below. */
export function TextField({ label, prefix, hint, error, large = false, ...rest }: TextFieldProps) {
  const message = error ?? hint;
  return (
    <View style={styles.root}>
      <ThemedText type="caption" weight="semibold" tone="secondary">
        {label}
      </ThemedText>
      <View
        style={[
          styles.field,
          large && styles.fieldLarge,
          error !== undefined && styles.fieldError,
        ]}>
        {prefix !== undefined && (
          <ThemedText type={large ? 'title' : 'body'} weight="bold" tone="secondary">
            {prefix}
          </ThemedText>
        )}
        <TextInput
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel={label}
          accessibilityHint={message}
          {...rest}
          style={[styles.input, large && styles.inputLarge]}
        />
      </View>
      {message !== undefined && (
        <ThemedText
          type="small"
          tone={error !== undefined ? 'alert' : 'secondary'}
          accessibilityLiveRegion={error !== undefined ? 'polite' : 'none'}>
          {message}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 8,
  },
  field: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: radius.row,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.field,
  },
  fieldLarge: {
    minHeight: 64,
  },
  fieldError: {
    borderColor: colors.alertDot,
  },
  input: {
    flex: 1,
    minHeight: touchTarget,
    color: colors.text,
    fontFamily: fontFamily.medium,
    fontSize: 15,
    paddingVertical: 0,
  },
  inputLarge: {
    fontFamily: fontFamily.extrabold,
    fontSize: 26,
    letterSpacing: -0.5,
  },
});
