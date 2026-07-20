import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components';
import { colors, radius } from '@/theme';
import { AppleIcon, GoogleIcon, KakaoIcon } from './brand-icons';

export type SocialProvider = 'kakao' | 'google' | 'apple';

type Spec = {
  bg: string;
  fg: string;
  label: string;
  border?: string;
  Icon: (p: { size?: number; color?: string }) => ReactElement;
};

// 각 사 로그인 버튼 가이드라인 준수: 카카오=옐로/블랙, 구글=화이트+4색G, 애플=블랙+화이트로고.
// 문구는 브랜드 워드마크 유지("Google"/"Apple"은 라틴 표기).
const SPEC: Record<SocialProvider, Spec> = {
  kakao: { bg: '#FEE500', fg: '#191919', label: '카카오로 계속하기', Icon: KakaoIcon },
  google: { bg: colors.white, fg: colors.text900, label: 'Google로 계속하기', border: colors.border, Icon: GoogleIcon },
  apple: { bg: '#000000', fg: colors.white, label: 'Apple로 계속하기', Icon: AppleIcon },
};

export type SocialLoginButtonProps = {
  provider: SocialProvider;
  /** "마지막 로그인" 뱃지 (직전에 이 provider로 로그인했을 때) */
  lastUsed?: boolean;
  onPress?: () => void;
};

/** S10/S1b 소셜 로그인 버튼. 브랜드 색·아이콘·문구 규정을 컴포넌트에 캡슐화. */
export function SocialLoginButton({ provider, lastUsed, onPress }: SocialLoginButtonProps) {
  const spec = SPEC[provider];
  const Icon = spec.Icon;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={spec.label}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: spec.bg },
        spec.border ? { borderWidth: 1, borderColor: spec.border } : null,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.iconSlot}>
        <Icon size={18} color={spec.fg} />
      </View>
      <Text style={styles.label} color={spec.fg}>{spec.label}</Text>
      {lastUsed ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText} color={colors.white}>마지막 로그인</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconSlot: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '700' },
  badge: {
    position: 'absolute',
    top: -10,
    right: 14,
    backgroundColor: colors.green700,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeText: { fontSize: 11, fontWeight: '800' },
});
