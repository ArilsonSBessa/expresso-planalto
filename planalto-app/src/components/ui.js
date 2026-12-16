import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, shadow } from '../theme';

// Equivalente ao .auth-card / .recharge-panel
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// .btn (cheio) e .btn.cadastro (contorno)
export function Button({ title, onPress, variant = 'primary', disabled, style }) {
  const outline = variant === 'outline';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        outline ? styles.btnOutline : styles.btnPrimary,
        pressed && (outline ? styles.btnOutlinePressed : styles.btnPrimaryPressed),
        disabled && { opacity: 0.6 },
        style,
      ]}
    >
      <Text style={[styles.btnText, outline && { color: colors.green }]}>{title}</Text>
    </Pressable>
  );
}

// .form-group (label + input)
export const Field = forwardRef(function Field({ label, error, style, ...inputProps }, ref) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.group, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        placeholderTextColor="#7E9496"
        {...inputProps}
        onFocus={(e) => {
          setFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          inputProps.onBlur?.(e);
        }}
        style={[styles.input, focused && styles.inputFocused, error && styles.inputError]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
});

// .alert / .alert-success / .alert-error
export function AlertBox({ type = 'success', message }) {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.alert, isError ? styles.alertError : styles.alertSuccess]}
    >
      <Text style={[styles.alertText, { color: isError ? colors.errorText : colors.successText }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 22,
    ...shadow,
  },
  btn: {
    minHeight: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  btnPrimary: { backgroundColor: colors.green },
  btnPrimaryPressed: { backgroundColor: colors.greenDark },
  btnOutline: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.green },
  btnOutlinePressed: { backgroundColor: '#F0FAF9' },
  btnText: { fontFamily: fonts.bodyExtra, fontSize: 16, color: colors.white },

  group: { marginBottom: 18 },
  label: { fontFamily: fonts.bodyBold, fontSize: 13.8, color: colors.label, marginBottom: 8 },
  input: {
    minHeight: 54,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  inputFocused: { borderColor: colors.lime, backgroundColor: colors.white },
  inputError: { borderColor: colors.errorBorder, backgroundColor: colors.errorBg },
  fieldError: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.errorText, marginTop: 6 },

  alert: { borderRadius: 10, borderWidth: 1, paddingVertical: 13, paddingHorizontal: 15, marginBottom: 18 },
  alertSuccess: { backgroundColor: colors.successBg, borderColor: colors.successBorder },
  alertError: { backgroundColor: colors.errorBg, borderColor: colors.errorBorder },
  alertText: { fontFamily: fonts.bodyBold, fontSize: 14.5, lineHeight: 21 },
});
