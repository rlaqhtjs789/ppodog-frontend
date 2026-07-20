import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text, useToast } from '@/components';
import { PawLogo } from '@/components/brand';
import { SocialLoginButton, type SocialProvider } from '@/features/auth';
import { colors, spacing } from '@/theme';

/**
 * S10 로그인 (기존 회원) — "이미 계정 있어요" 진입. 재로그인 전용.
 * 소셜 버튼은 UI만; 실제 인증은 백엔드(NestJS auth) 연동 후 동작.
 */
export function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const onProvider = (_provider: SocialProvider) => {
    toast.show('로그인은 백엔드 연동 후 동작해요');
  };

  return (
    <LinearGradient colors={[colors.bg, colors.green100]} style={styles.root}>
      <View
        style={[
          styles.inner,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back} accessibilityRole="button">
          <Icon name="chevron-back" size={22} color={colors.text900} />
        </Pressable>

        <View style={styles.center}>
          <PawLogo size={88} />
          <Text variant="body" center color={colors.text600} style={styles.copy}>
            가입할 때 쓴 계정으로 로그인하면{'\n'}산책 기록이 그대로 돌아와요
          </Text>
        </View>

        <View style={styles.actions}>
          <SocialLoginButton provider="kakao" lastUsed onPress={() => onProvider('kakao')} />
          <SocialLoginButton provider="google" onPress={() => onProvider('google')} />
          <SocialLoginButton provider="apple" onPress={() => onProvider('apple')} />
          <Text variant="caption" center style={styles.terms}>
            로그인하면 이용약관 및 개인정보처리방침에 동의하게 돼요
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: spacing.xxl },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl },
  copy: { lineHeight: 24 },
  actions: { gap: spacing.md },
  terms: { lineHeight: 18, marginTop: spacing.xs },
});
