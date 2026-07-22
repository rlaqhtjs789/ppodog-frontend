import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing } from '../../theme';
import { Text } from './Text';

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** 스크림 투명도(0~1). 낮추면 뒤 화면이 비친다(로그인 시트에서 방금 걸은 경로 노출). 기본 0.4 */
  scrimOpacity?: number;
  /** 스크림 탭 / 아래로 드래그로 닫기 허용. 기본 true */
  dismissOnBackdrop?: boolean;
  /** 입력이 있는 시트 — 키보드가 뜨면 시트를 위로 밀어 올린다. 기본 false */
  avoidKeyboard?: boolean;
};

/** 측정 전 시트를 화면 밖에 숨겨둘 넉넉한 폴백 높이 */
const FALLBACK_HEIGHT = 900;

/**
 * 바텀시트 — 상단 라운드 24 + 핸들 바.
 * 스크림(딤드)은 opacity 로 **페이드 인/아웃**, 시트는 translateY 로 **슬라이드** — 둘을 분리해
 * 딤드가 시트와 함께 올라오지 않게 한다. 핸들 바를 아래로 드래그하면 닫힌다.
 * 뒤 화면이 비쳐야 손실 회피가 작동하므로 풀스크린이 아니라 스크림 위에 뜬다.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  scrimOpacity = 0.4,
  dismissOnBackdrop = true,
  avoidKeyboard = false,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  // visible → false 여도 닫힘 애니메이션 동안 계속 마운트해 둔다.
  const [mounted, setMounted] = useState(visible);
  const [sheetHeight, setSheetHeight] = useState(0);

  // 0 = 완전히 열림, 양수 = 아래로 내려간 오프셋. 측정 전에는 화면 밖(FALLBACK).
  const translateY = useRef(new Animated.Value(FALLBACK_HEIGHT)).current;

  // 핸들러가 최신 값을 보도록 ref 로 미러링(PanResponder 는 1회만 생성).
  const heightRef = useRef(0);
  heightRef.current = sheetHeight || FALLBACK_HEIGHT;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const dismissRef = useRef(dismissOnBackdrop);
  dismissRef.current = dismissOnBackdrop;

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      // 높이 측정 후 위로 슬라이드 인.
      if (sheetHeight > 0) {
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          speed: 16,
          bounciness: 3,
        }).start();
      }
    } else {
      // 아래로 슬라이드 아웃 → 끝나면 언마운트.
      Animated.timing(translateY, {
        toValue: heightRef.current,
        duration: 220,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, mounted, sheetHeight, translateY]);

  // 스크림은 시트 위치에 따라 페이드: 열림(0)→불투명, 내려갈수록→투명.
  const scrimAnimatedOpacity = translateY.interpolate({
    inputRange: [0, heightRef.current],
    outputRange: [scrimOpacity, 0],
    extrapolate: 'clamp',
  });

  const pan = useRef(
    PanResponder.create({
      // 핸들에 손을 대는 순간부터 응답자를 잡는다(이동 전에도).
      onStartShouldSetPanResponder: () => dismissRef.current,
      onMoveShouldSetPanResponder: (_, g) => dismissRef.current && g.dy > 3,
      // 드래그 도중 다른 컴포넌트가 응답권을 뺏지 못하게.
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        const shouldClose = g.dy > heightRef.current * 0.3 || g.vy > 0.9;
        if (shouldClose) {
          onCloseRef.current();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            speed: 18,
            bounciness: 2,
          }).start();
        }
      },
    }),
  ).current;

  if (!mounted) return null;

  const Fill = avoidKeyboard ? KeyboardAvoidingView : View;
  const fillProps = avoidKeyboard ? { behavior: Platform.OS === 'ios' ? ('padding' as const) : undefined } : {};

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Fill style={styles.fill} {...fillProps}>
        <Animated.View
          style={[styles.scrim, { backgroundColor: colors.text900, opacity: scrimAnimatedOpacity }]}
          pointerEvents="none"
        />
        <Pressable style={styles.scrimTouch} onPress={dismissOnBackdrop ? onClose : undefined} />
        <Animated.View
          style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl, transform: [{ translateY }] }]}
          onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
        >
          <View style={styles.handleZone} {...pan.panHandlers}>
            <View style={styles.handle} />
          </View>
          {title ? (
            <Text style={styles.title} center>
              {title}
            </Text>
          ) : null}
          {children}
        </Animated.View>
      </Fill>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  scrimTouch: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    gap: spacing.md,
    ...(shadow.sheet as object),
  },
  // 핸들 주변으로 넉넉한 터치 영역(잡기 쉽게).
  handleZone: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    marginTop: -spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  title: { fontSize: 17, fontWeight: '800', color: colors.text900 },
});
