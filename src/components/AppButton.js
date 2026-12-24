import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';

/**
 * Reusable accessible button component (Prompt 4).
 * Variants: primary, secondary, outline, danger, ghost.
 */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  iconName,
  iconPosition = 'left',
  fullWidth = true,
  accessibilityLabel,
  style,
  textStyle,
  testID,
}) {
  const isDisabled = disabled || loading;

  const variantContainerStyles = {
    primary: styles.primaryContainer,
    secondary: styles.secondaryContainer,
    outline: styles.outlineContainer,
    danger: styles.dangerContainer,
    ghost: styles.ghostContainer,
    success: styles.successContainer,
  };

  const variantTextStyles = {
    primary: styles.primaryText,
    secondary: styles.secondaryText,
    outline: styles.outlineText,
    danger: styles.dangerText,
    ghost: styles.ghostText,
    success: styles.successText,
  };

  const spinnerColor =
    variant === 'outline' || variant === 'ghost' || variant === 'secondary'
      ? theme.colors.primary
      : theme.colors.textInverse;

  const iconColor =
    variant === 'outline' || variant === 'ghost'
      ? theme.colors.primary
      : variant === 'secondary'
      ? theme.colors.primaryDark
      : theme.colors.textInverse;

  const sizeStyles = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
  };

  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.base,
        sizeStyles[size] || sizeStyles.md,
        variantContainerStyles[variant] || variantContainerStyles.primary,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View style={styles.content}>
          {iconName && iconPosition === 'left' ? (
            <Ionicons
              name={iconName}
              size={size === 'sm' ? 16 : 20}
              color={iconColor}
              style={styles.iconLeft}
            />
          ) : null}

          <Text
            style={[
              styles.baseText,
              size === 'sm' && styles.textSm,
              variantTextStyles[variant] || variantTextStyles.primary,
              textStyle,
            ]}
          >
            {title}
          </Text>

          {iconName && iconPosition === 'right' ? (
            <Ionicons
              name={iconName}
              size={size === 'sm' ? 16 : 20}
              color={iconColor}
              style={styles.iconRight}
            />
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  sizeSm: {
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
  },
  sizeMd: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
  },
  sizeLg: {
    minHeight: 58,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.md + 2,
  },
  primaryContainer: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.button,
  },
  secondaryContainer: {
    backgroundColor: theme.colors.primaryLight,
  },
  outlineContainer: {
    backgroundColor: theme.colors.card,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  dangerContainer: {
    backgroundColor: theme.colors.danger,
  },
  successContainer: {
    backgroundColor: theme.colors.success,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
    ...theme.shadows.none,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseText: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.semibold,
    letterSpacing: 0.2,
  },
  textSm: {
    fontSize: theme.fontSizes.sm,
  },
  primaryText: {
    color: theme.colors.textInverse,
  },
  secondaryText: {
    color: theme.colors.primaryDark,
  },
  outlineText: {
    color: theme.colors.primary,
  },
  dangerText: {
    color: theme.colors.textInverse,
  },
  successText: {
    color: theme.colors.textInverse,
  },
  ghostText: {
    color: theme.colors.primary,
  },
  iconLeft: {
    marginRight: theme.spacing.sm,
  },
  iconRight: {
    marginLeft: theme.spacing.sm,
  },
});
