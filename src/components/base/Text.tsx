import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { fontFamily, typography, TypographyVariant } from '../../theme';

export type TextProps = RNTextProps & {
  /** 타이포 프리셋. 기본 body */
  variant?: TypographyVariant;
  /** 색 오버라이드 (프리셋 색 대신) */
  color?: string;
  center?: boolean;
};

/**
 * 앱 표준 텍스트. 항상 이 컴포넌트를 쓰면 폰트/색/사이즈가 디자인 시스템에 고정된다.
 * variant="brand|brandTitle|stat" 는 Jua, 나머지는 UI 폰트.
 */
export function Text({ variant = 'body', color, center, style, ...rest }: TextProps) {
  const preset = typography[variant];
  return (
    <RNText
      style={[
        { fontFamily: fontFamily.ui },
        preset,
        color ? { color } : null,
        center ? styles.center : null,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
