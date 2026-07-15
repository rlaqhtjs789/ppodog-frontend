import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing } from '../../theme';
import { Text } from './Text';

type ToastTone = 'default' | 'accent';

type ToastState = { message: string; emoji?: string; tone: ToastTone } | null;

type ToastContextValue = {
  /** 토스트 띄우기 — "오늘 산책이 저장됐어요" 같은 짧은 확인 메시지 */
  show: (message: string, opts?: { emoji?: string; tone?: ToastTone; duration?: number }) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** 앱 루트를 감싸 useToast() 를 활성화한다. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ToastState>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 20, duration: 180, useNativeDriver: true }),
    ]).start(() => setState(null));
  }, [opacity, translateY]);

  const show = useCallback<ToastContextValue['show']>(
    (message, opts) => {
      if (timer.current) clearTimeout(timer.current);
      setState({ message, emoji: opts?.emoji, tone: opts?.tone ?? 'default' });
      opacity.setValue(0);
      translateY.setValue(20);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 16, stiffness: 180 }),
      ]).start();
      timer.current = setTimeout(hide, opts?.duration ?? 2200);
    },
    [opacity, translateY, hide],
  );

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {state ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toast,
            state.tone === 'accent' ? styles.accent : styles.default,
            { bottom: insets.bottom + 90, opacity, transform: [{ translateY }] },
          ]}
        >
          {state.emoji ? <Text style={styles.emoji}>{state.emoji}</Text> : null}
          <Text style={styles.text} color={colors.white}>
            {state.message}
          </Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast 는 <ToastProvider> 안에서만 사용할 수 있어요.');
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: '86%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    ...(shadow.primary as object),
  },
  default: { backgroundColor: colors.text900 },
  accent: { backgroundColor: colors.coral },
  emoji: { fontSize: 16 },
  text: { fontSize: 14, fontWeight: '700' },
});
