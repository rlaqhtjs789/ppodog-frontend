import { Tabs } from 'expo-router';
import { colors } from '@/theme';

// 메인 탭 3개 — 홈 / 기록 / 나의 뽀독 (SCREENS.md S3·S4·S5)
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green700,
        tabBarInactiveTintColor: colors.text400,
      }}
    >
      <Tabs.Screen name="index" options={{ title: '홈' }} />
      <Tabs.Screen name="records" options={{ title: '기록' }} />
      <Tabs.Screen name="my" options={{ title: '나의 뽀독' }} />
    </Tabs>
  );
}
