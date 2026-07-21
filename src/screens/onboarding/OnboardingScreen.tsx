import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components';
import { PawLogo } from '@/components/brand';
import { colors, fontFamily, spacing } from '@/theme';

/**
 * S1 온보딩 — 앱의 첫인상. 로그인 없이 "시작하기"로 게스트 진입.
 * 심볼이 스탬프처럼 찍히며 등장(브랜드 모먼트).
 */
export function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 420, useNativeDriver: true }),
    ]).start();
  }, [scale, opacity]);

  return (
    <LinearGradient colors={[colors.bg, colors.green100]} style={styles.root}>
      <View
        style={[
          styles.inner,
          { paddingTop: insets.top + 72, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <View style={styles.hero}>
          <Animated.View style={{ transform: [{ scale }], opacity }}>
            <PawLogo size={120} />
          </Animated.View>
          <View style={styles.textBlock}>
            <Text style={styles.brand}>뽀독</Text>
            <Text style={styles.tagline}>매일의 산책이{'\n'}발도장으로 쌓이는 곳</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button label="시작하기" onPress={() => router.push('/register')} />
          <Button
            variant="ghost"
            label="이미 계정이 있어요"
            onPress={() => router.push('/login')}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 28, alignItems: 'center' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  textBlock: { alignItems: 'center', gap: 10 },
  brand: { fontFamily: fontFamily.brand, fontSize: 46, color: colors.green700, lineHeight: 52 },
  tagline: { fontFamily: fontFamily.ui, fontSize: 17, color: colors.text600, textAlign: 'center', lineHeight: 27 },
  actions: { alignSelf: 'stretch', gap: spacing.md },
});
