import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '../../theme';
import { Icon } from './Icon';

export type NotificationBellProps = {
  /** 신규 알림 여부 — true일 때만 벨이 흔들리고 코랄 뱃지가 뜬다. false면 정지. */
  hasNew?: boolean;
  onPress?: () => void;
  /** 뱃지 테두리 색(배경과 같게). 기본 앱 배경. */
  ringColor?: string;
};

// 디자인 bellRing 키프레임 (앞 24%만 흔들고 나머지는 정지 → 2.6s마다 반복).
const RING_INPUT = [0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 1];
const RING_OUTPUT = ['0deg', '14deg', '-12deg', '9deg', '-6deg', '3deg', '0deg', '0deg'];

/** 헤더 우상단 알림 벨 — 신규 알림이 있으면 흔들림 + 코랄 뱃지. 디자인 S3/S4/S8 헤더 규격. */
export function NotificationBell({ hasNew = false, onPress, ringColor = colors.bg }: NotificationBellProps) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasNew) {
      t.stopAnimation();
      t.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [hasNew, t]);

  const rotate = t.interpolate({ inputRange: RING_INPUT, outputRange: RING_OUTPUT });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hasNew ? '알림 (신규)' : '알림'}
      hitSlop={8}
      style={({ pressed }) => [styles.circle, pressed && { opacity: 0.7 }]}
    >
      <Animated.View style={{ transform: [{ rotate }], transformOrigin: 'center 20%' }}>
        <Icon name="bell" size={18} color={colors.green700} />
      </Animated.View>
      {hasNew ? <View style={[styles.badge, { borderColor: ringColor }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
    borderWidth: 1.5,
  },
});
