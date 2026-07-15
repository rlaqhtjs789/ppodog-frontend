import { useVideoPlayer, VideoView } from 'expo-video';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

/** 스플래시 라이트 배경 — 영상 첫 프레임(#F9F9F9)과 네이티브 스플래시를 잇는 색 */
const SPLASH_BG = '#F7FAF8';

/** 4초 영상. 이벤트가 안 올 경우를 대비한 안전 상한(ms) */
const SAFETY_TIMEOUT = 6000;

const source = require('../../assets/splash/splash-video.mp4');

export type VideoSplashProps = {
  /** 영상이 끝나고 페이드아웃까지 완료되면 호출 — 오버레이를 언마운트한다 */
  onFinish: () => void;
};

/**
 * 앱 위에 얹히는 풀스크린 영상 스플래시.
 * 네이티브 스플래시(정적 심볼)를 유지하다가 영상이 준비되면 넘겨받고,
 * 재생이 끝나면 페이드아웃하며 실제 화면을 드러낸다.
 */
export function VideoSplash({ onFinish }: VideoSplashProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const nativeHidden = useRef(false);
  const finishing = useRef(false);

  const player = useVideoPlayer(source, (p) => {
    p.muted = true;
    p.loop = false;
    p.play();
  });

  useEffect(() => {
    const hideNative = () => {
      if (nativeHidden.current) return;
      nativeHidden.current = true;
      // 영상 준비 완료 → 정적 네이티브 스플래시 내려서 영상으로 자연스럽게 인계
      SplashScreen.hideAsync().catch(() => {});
    };

    const fadeOut = () => {
      if (finishing.current) return;
      finishing.current = true;
      hideNative();
      Animated.timing(opacity, {
        toValue: 0,
        duration: 320,
        useNativeDriver: true,
      }).start(() => onFinish());
    };

    const subs = [
      player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay') hideNative();
      }),
      player.addListener('playToEnd', fadeOut),
    ];
    if (player.status === 'readyToPlay') hideNative();

    const safety = setTimeout(fadeOut, SAFETY_TIMEOUT);
    return () => {
      subs.forEach((s) => s.remove());
      clearTimeout(safety);
    };
  }, [player, opacity, onFinish]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { opacity }]} pointerEvents="none">
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: SPLASH_BG },
});
