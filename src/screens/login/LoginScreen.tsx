import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text, useToast } from '@/components';
import { PawLogo } from '@/components/brand';
import { authApi, authSession, SocialLoginButton, type SocialProvider } from '@/features/auth';
import { dogApi } from '@/features/dog';
import { colors, spacing } from '@/theme';

/**
 * S10 로그인 — 카카오 첫 인증이면 서버가 계정을 만들고,
 * 강아지 등록 여부에 따라 홈 또는 등록 화면으로 이동한다.
 */
export function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onProvider = async (provider: SocialProvider) => {
    if (busy) return;
    if (provider !== 'kakao') {
      toast.show('현재 카카오 로그인을 먼저 연결하고 있어요');
      return;
    }
    if (!process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY) {
      toast.show('카카오 앱 키가 설정되지 않았어요');
      return;
    }
    setBusy(true);
    try {
      const { login } = await import('@react-native-kakao/user');
      const kakaoToken = await login();
      const { accessToken } = await authApi.kakaoLogin({ accessToken: kakaoToken.accessToken });
      await authApi.getMe(accessToken);
      await authSession.save(accessToken);
      const dogs = await dogApi.findAll();
      router.replace(dogs.length > 0 ? '/(tabs)' : '/register');
    } catch (error) {
      console.error('LoginScreen.onProvider', error);
      toast.show('로그인에 실패했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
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
            카카오로 계속하면 내 강아지를 만날 수 있어요{'\n'}처음이라면 계정이 자동으로 만들어져요
          </Text>
        </View>

        <View style={styles.actions}>
          <SocialLoginButton provider="kakao" lastUsed onPress={() => void onProvider('kakao')} />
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
