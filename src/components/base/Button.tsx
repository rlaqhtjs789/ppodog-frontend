import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radius, shadow } from '../../theme';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  variant?: ButtonVariant;
  /** 라벨 앞 요소 (이모지 문자열 또는 아이콘 노드) */
  leading?: React.ReactNode | string;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
};

const SPEC: Record<
  ButtonVariant,
  { bg: string; fg: string; height: number; radius: number; fontSize: number; shadow?: ViewStyle }
> = {
  primary: { bg: colors.green500, fg: colors.onGreen, height: 56, radius: radius.xl, fontSize: 18, shadow: shadow.primary },
  secondary: { bg: colors.green100, fg: colors.green700, height: 52, radius: radius.lg, fontSize: 16 },
  accent: { bg: colors.coral, fg: colors.white, height: 52, radius: radius.lg, fontSize: 16 },
  ghost: { bg: 'transparent', fg: colors.text600, height: 44, radius: radius.lg, fontSize: 15 },
};

/**
 * 기본 버튼. primary=산책 시작 등 주 CTA(그린), secondary=보조,
 * accent=구독 등 특별한 순간(코랄), ghost=텍스트 버튼.
 */
export function Button({
  label,
  variant = 'primary',
  leading,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  ...rest
}: ButtonProps) {
  const spec = SPEC[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: isDisabled ? colors.green050 : spec.bg,
          height: spec.height,
          borderRadius: spec.radius,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          paddingHorizontal: fullWidth ? 0 : 24,
        },
        !isDisabled && variant === 'primary' && spec.shadow,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={isDisabled ? colors.textDisabled : spec.fg} />
      ) : (
        <View style={styles.row}>
          {typeof leading === 'string' ? (
            <Text style={{ fontSize: spec.fontSize }}>{leading}</Text>
          ) : (
            leading
          )}
          <Text
            style={{ fontSize: spec.fontSize, fontWeight: variant === 'ghost' ? '600' : '700' }}
            color={isDisabled ? colors.textDisabled : spec.fg}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
