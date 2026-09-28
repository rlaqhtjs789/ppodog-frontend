import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '@/components';
import { VideoSplash } from '@/splash/VideoSplash';
import { colors, useAppFonts } from '@/theme';
import { initializeKakaoSDK } from '@react-native-kakao/core';

// 폰트 로드 + 영상 스플래시가 끝날 때까지 네이티브 스플래시 유지
SplashScreen.preventAutoHideAsync();

/**
 * 루트 레이아웃 — 기존 App.tsx의 프로바이더/스플래시 셋업을 expo-router로 이관.
 * 라우트 트리는 app/ 폴더 구조가 자동 생성하고, 실제 화면은 src/screens 에 있다.
 */
export default function RootLayout() {
  // 카카오 SDK 초기화
  useEffect(() => {
    const kakaoKey = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;
    if (kakaoKey) {
      initializeKakaoSDK(kakaoKey);
    }
  }, []);

  // 커스텀 훅으로 폰트 로드
  const [fontsLoaded, fontError] = useAppFonts();
  const [splashDone, setSplashDone] = useState(false);
  // 폰트가 아직이면 네이티브 스플래시(정적 심볼)를 계속 띄워둔다
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
          }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen
            name="walk/active"
            options={{ presentation: "fullScreenModal" }}
          />
          <Stack.Screen name="walk/[id]" />
          <Stack.Screen name="showcase" />
        </Stack>
        {!splashDone && <VideoSplash onFinish={() => setSplashDone(true)} />}
      </ToastProvider>
    </SafeAreaProvider>
  );
}
