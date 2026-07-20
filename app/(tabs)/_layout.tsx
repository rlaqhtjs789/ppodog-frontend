import { Tabs } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName, Text } from '@/components';
import { colors, radius, shadow } from '@/theme';

// 탭 메타 — 라우트 이름 → 아이콘(SVG)/라벨. 디자인 "탭바 LIQUID GLASS" 기준.
const TAB_META: Record<string, { icon: IconName; label: string }> = {
  index: { icon: 'home', label: '홈' },
  records: { icon: 'calendar', label: '기록' },
  my: { icon: 'paw-tab', label: '나의 뽀독' },
};

const PAD = 5; // 알약 안쪽 여백(하이라이트 상하좌우)

// expo-router Tabs 가 tabBar 로 넘기는 props 중 사용하는 부분만 구조적으로 선언.
type TabRoute = { key: string; name: string };
type TabBarProps = {
  state: { index: number; routes: TabRoute[] };
  navigation: {
    emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
};

/** 디자인 리퀴드 글라스 플로팅 탭바 — 프로스티드 알약 + 슬라이딩 하이라이트 + SVG 아이콘. */
function GlassTabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [pillWidth, setPillWidth] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;

  const step = pillWidth / state.routes.length; // 한 탭 폭
  const highlightWidth = step - PAD * 2;

  useEffect(() => {
    Animated.spring(slide, {
      toValue: state.index * step,
      useNativeDriver: true,
      speed: 14,
      bounciness: 8,
    }).start();
  }, [state.index, step, slide]);

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom || 12 }]} pointerEvents="box-none">
      <View style={styles.pill} onLayout={(e) => setPillWidth(e.nativeEvent.layout.width)}>
        {/* 슬라이딩 하이라이트 */}
        {pillWidth > 0 && (
          <Animated.View
            style={[
              styles.highlight,
              { width: highlightWidth, transform: [{ translateX: slide }] },
            ]}
          />
        )}
        {state.routes.map((route) => {
          const meta = TAB_META[route.name];
          if (!meta) return null;
          const focused = state.index === state.routes.indexOf(route);
          const tint = focused ? colors.green700 : colors.text400;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              style={styles.tab}
            >
              <Icon name={meta.icon} size={22} color={tint} />
              <Text style={[styles.label, { color: tint }]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// 메인 탭 3개 — 홈 / 기록 / 마이 (SCREENS.md S3·S4·S5)
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <GlassTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="records" />
      <Tabs.Screen name="my" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
  },
  pill: {
    height: 66,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    flexDirection: 'row',
    padding: PAD,
    ...(shadow.sheet as object),
  },
  highlight: {
    position: 'absolute',
    top: PAD,
    left: PAD,
    height: 66 - PAD * 2,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    ...(shadow.card as object),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: { fontSize: 11, fontWeight: '700' },
});
