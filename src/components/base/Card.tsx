import { Pressable, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '../../theme';

export type CardTone = 'surface' | 'light' | 'deep' | 'muted';

export type CardProps = ViewProps & {
  /** surface=흰 카드+테두리 · light=라이트그린 · deep=딥그린(완료카드) · muted=오프화이트 */
  tone?: CardTone;
  /** 그림자 표시 (surface 톤 기본 true) */
  elevated?: boolean;
  padding?: number;
  onPress?: () => void;
  style?: ViewStyle;
};

const TONE: Record<CardTone, { bg: string; border?: string }> = {
  surface: { bg: colors.surface, border: colors.border },
  light: { bg: colors.green100 },
  deep: { bg: colors.green700 },
  muted: { bg: colors.bg, border: colors.border },
};

export function Card({
  tone = 'surface',
  elevated,
  padding = spacing.xl,
  onPress,
  style,
  children,
  ...rest
}: CardProps) {
  const t = TONE[tone];
  const showShadow = elevated ?? tone === 'surface';
  const boxStyle: ViewStyle[] = [
    styles.base,
    { backgroundColor: t.bg, padding },
    t.border ? { borderWidth: 1, borderColor: t.border } : null,
    showShadow ? (shadow.card as ViewStyle) : null,
    style,
  ].filter(Boolean) as ViewStyle[];

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [boxStyle, pressed && styles.pressed]} {...rest}>
        {children}
      </Pressable>
    );
  }
  return (
    <View style={boxStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.xxl },
  pressed: { opacity: 0.96, transform: [{ scale: 0.995 }] },
});
