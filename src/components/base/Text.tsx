import { Text as RNText, TextProps as RNTextProps, StyleSheet, type TextStyle } from 'react-native';
import { fontFamily, pretendardByWeight, typography, TypographyVariant } from '../../theme';

export type TextProps = RNTextProps & {
  /** 타이포 프리셋. 기본 body */
  variant?: TypographyVariant;
  /** 색 오버라이드 (프리셋 색 대신) */
  color?: string;
  center?: boolean;
};

/**
 * 앱 표준 텍스트. 항상 이 컴포넌트를 쓰면 폰트/색/사이즈가 디자인 시스템에 고정된다.
 * variant="brand|brandTitle|stat" 는 Jua, 나머지는 Pretendard.
 *
 * RN은 커스텀 폰트의 fontWeight 를 합성하지 않으므로, 최종 fontWeight 를 읽어
 * 해당 Pretendard weight 패밀리로 치환한다(iOS/Android 동일 렌더). fontFamily 를 직접 준
 * 경우(예: Jua)는 그대로 존중한다.
 */
export function Text({ variant = 'body', color, center, style, ...rest }: TextProps) {
  const preset = typography[variant] as TextStyle;
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;

  const explicitFamily = flat.fontFamily ?? preset.fontFamily; // Jua 등 직접 지정 우선
  const weight = String(flat.fontWeight ?? preset.fontWeight ?? 'normal');
  const family = explicitFamily ?? pretendardByWeight[weight] ?? fontFamily.ui;
  const isPretendard = family.startsWith('Pretendard');

  return (
    <RNText
      style={[
        preset,
        color ? { color } : null,
        center ? styles.center : null,
        style,
        // weight는 패밀리에 인코딩됨 → Pretendard일 땐 합성 볼드 방지 위해 normal 고정
        { fontFamily: family, ...(isPretendard ? { fontWeight: 'normal' as const } : null) },
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
