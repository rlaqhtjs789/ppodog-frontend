import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from './src/components';
import { DesignShowcase } from './src/showcase/DesignShowcase';
import { VideoSplash } from './src/splash/VideoSplash';
import { colors, useAppFonts } from './src/theme';

// 폰트 로드 + 영상 스플래시가 끝날 때까지 네이티브 스플래시 유지
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useAppFonts();
  const [splashDone, setSplashDone] = useState(false);

  // 폰트가 아직이면 네이티브 스플래시(정적 심볼)를 계속 띄워둔다
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <View style={styles.root}>
          <StatusBar style="dark" />
          <DesignShowcase />
          {!splashDone && <VideoSplash onFinish={() => setSplashDone(true)} />}
        </View>
      </ToastProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
});
