import { StyleSheet, View } from 'react-native';
import { BottomSheet, PawLogo, Text } from '@/components';
import { colors, spacing } from '@/theme';
import { SocialLoginButton, type SocialProvider } from './SocialLoginButton';

export type LoginSheetProps = {
  visible: boolean;
  /** 완료한 첫 산책의 강아지 이름 — "{이름}와의 첫 산책을 남겨두세요" */
  dogName?: string;
  onClose: () => void;
  onLogin: (provider: SocialProvider) => void;
};

/**
 * S1b 간편가입 유도 시트 — 첫 산책 완료(비로그인) 직후 뜬다.
 * 풀스크린 금지: 뒤에 방금 걸은 경로(S7)가 비쳐야 손실 회피가 작동(scrim 낮춤).
 * 소셜 로그인 규정은 SocialLoginButton 에 캡슐화. 실제 인증은 백엔드 연동 후.
 */
export function LoginSheet({ visible, dogName, onClose, onLogin }: LoginSheetProps) {
  const who = dogName ? `${dogName}와의 첫 산책을` : '방금 걸은 첫 산책을';
  return (
    <BottomSheet visible={visible} onClose={onClose} scrimOpacity={0.25}>
      <View style={styles.head}>
        <PawLogo size={44} />
        <Text style={styles.title}>{who} 남겨두세요</Text>
        <Text style={styles.desc}>로그인하면 이 기록이 그대로 저장돼요</Text>
      </View>
      <View style={styles.buttons}>
        <SocialLoginButton provider="kakao" onPress={() => onLogin('kakao')} />
        <SocialLoginButton provider="google" onPress={() => onLogin('google')} />
        <SocialLoginButton provider="apple" onPress={() => onLogin('apple')} />
      </View>
      <Text style={styles.terms}>계속하면 이용약관 및 개인정보처리방침에 동의하게 돼요</Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  title: { fontSize: 19, fontWeight: '800', color: colors.text900, textAlign: 'center' },
  desc: { fontSize: 14, color: colors.text400, textAlign: 'center', lineHeight: 14 * 1.5 },
  buttons: { gap: spacing.sm + 2 },
  terms: { fontSize: 11, color: colors.text400, textAlign: 'center' },
});
