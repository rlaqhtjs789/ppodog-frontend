import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import MapView, { Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polyline as SvgPolyline } from 'react-native-svg';
import { Icon, Text } from '@/components';
import { walkService, type GeoPoint } from '@/features/walk';
import { colors, radius, shadow, spacing } from '@/theme';

const HOLD_MS = 1100; // "길게 눌러 종료" 유지 시간
// 첫 GPS 픽스 전 기본 지도 영역 (서울시청). followsUserLocation 이 잡히면 사용자 위치로 이동.
const DEFAULT_REGION = { latitude: 37.5665, longitude: 126.978, latitudeDelta: 0.006, longitudeDelta: 0.006 };

/**
 * S6 산책 중 — 지도 위 실시간 경로 + 시간/거리 + 일시정지/길게눌러종료.
 * expo-location 으로 포그라운드 GPS 추적(무료), 지도는 expo-maps AppleMaps(iOS, 무료).
 * 종료 시 walkService.create → S7. (Android/web 은 지도 대신 경로 라인 폴백)
 */
export function WalkActiveScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ dogIds?: string }>();
  const dogIds = useMemo(() => (params.dogIds ? params.dogIds.split(',').filter(Boolean) : []), [params.dogIds]);

  const [granted, setGranted] = useState<boolean | null>(null);
  const [path, setPath] = useState<GeoPoint[]>([]);
  const [distanceM, setDistanceM] = useState(0);
  const [elapsed, setElapsed] = useState(0); // 초
  const [paused, setPaused] = useState(false);
  const [saving, setSaving] = useState(false);

  const startedAt = useRef(new Date().toISOString());
  const sub = useRef<Location.LocationSubscription | null>(null);
  const lastPoint = useRef<GeoPoint | null>(null);
  const pausedRef = useRef(false);

  // 위치 권한 요청 + 추적 시작 (권한 안내 시트/ OS 팝업은 홈에서 선행)
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { granted: ok } = await Location.requestForegroundPermissionsAsync();
      if (!mounted) return;
      setGranted(ok);
      if (!ok) return;
      sub.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 4, timeInterval: 2000 },
        (loc) => {
          if (pausedRef.current) return;
          const pt: GeoPoint = { lat: loc.coords.latitude, lng: loc.coords.longitude, t: loc.timestamp };
          if (lastPoint.current) setDistanceM((d) => d + haversineM(lastPoint.current as GeoPoint, pt));
          lastPoint.current = pt;
          setPath((prev) => [...prev, pt]);
        }
      );
    })();
    return () => {
      mounted = false;
      sub.current?.remove();
    };
  }, []);

  // 경과 시간 (일시정지 중엔 멈춤)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!pausedRef.current) setElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const togglePause = () => {
    setPaused((p) => {
      pausedRef.current = !p;
      return !p;
    });
  };

  const endWalk = async () => {
    if (saving) return;
    setSaving(true);
    sub.current?.remove();
    try {
      const walk = await walkService.create({
        dogIds,
        startedAt: startedAt.current,
        endedAt: new Date().toISOString(),
        distanceM: Math.round(distanceM),
        durationS: elapsed,
        path,
      });
      router.replace(`/walk/complete?id=${walk.id}`);
    } finally {
      setSaving(false);
    }
  };

  const km = (distanceM / 1000).toFixed(1);

  return (
    <View style={styles.root}>
      {/* 지도 (iOS=애플지도, 무료) 또는 경로 폴백 */}
      {Platform.OS === 'ios' && granted ? (
        <MapView
          style={StyleSheet.absoluteFill}
          provider={PROVIDER_DEFAULT}
          initialRegion={DEFAULT_REGION}
          showsUserLocation
          followsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          toolbarEnabled={false}
        >
          {path.length >= 2 ? (
            <Polyline
              coordinates={path.map((p) => ({ latitude: p.lat, longitude: p.lng }))}
              strokeColor={colors.green500}
              strokeWidth={6}
              lineJoin="round"
              lineCap="round"
            />
          ) : null}
        </MapView>
      ) : (
        <View style={styles.fallback}>
          <RouteFallback path={path} />
          {granted === false ? (
            <Text style={styles.permText}>위치 권한이 없어 경로를 기록할 수 없어요</Text>
          ) : granted === null ? (
            <ActivityIndicator color={colors.green500} />
          ) : null}
        </View>
      )}

      {/* 상단 시간·거리 pill */}
      <View style={[styles.statPill, { top: insets.top + spacing.sm }]}>
        <View style={styles.statCol}>
          <Text style={styles.statValue}>{formatDuration(elapsed)}</Text>
          <Text style={styles.statLabel}>시간</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCol}>
          <Text style={[styles.statValue, { color: colors.green700 }]}>{km}km</Text>
          <Text style={styles.statLabel}>거리</Text>
        </View>
      </View>

      {paused ? (
        <View style={[styles.pausedBadge, { top: insets.top + 92 }]}>
          <Text style={styles.pausedText}>일시정지됨</Text>
        </View>
      ) : null}

      {/* 하단 컨트롤 */}
      <View style={[styles.controls, { bottom: insets.bottom + spacing.xl }]}>
        <Pressable onPress={togglePause} accessibilityRole="button" accessibilityLabel={paused ? '재개' : '일시정지'} style={styles.pauseBtn}>
          <Icon name={paused ? 'paw' : 'pause'} size={26} color={colors.green700} />
        </Pressable>
        <HoldToEnd onEnd={endWalk} saving={saving} />
      </View>
    </View>
  );
}

/* ---------- 길게 눌러 종료 ---------- */

function HoldToEnd({ onEnd, saving }: { onEnd: () => void; saving: boolean }) {
  const fill = useRef(new Animated.Value(0)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);

  const start = () => {
    fill.setValue(0);
    anim.current = Animated.timing(fill, { toValue: 1, duration: HOLD_MS, useNativeDriver: false });
    anim.current.start(({ finished }) => {
      if (finished) onEnd();
    });
  };
  const cancel = () => {
    anim.current?.stop();
    Animated.timing(fill, { toValue: 0, duration: 160, useNativeDriver: false }).start();
  };

  return (
    <Pressable
      onPressIn={start}
      onPressOut={cancel}
      disabled={saving}
      accessibilityRole="button"
      accessibilityLabel="길게 눌러 종료"
      style={styles.endBtn}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.endFill, { width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
      {saving ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={styles.endText}>길게 눌러 종료</Text>
      )}
    </Pressable>
  );
}

/* ---------- 경로 폴백 (지도 없는 플랫폼) ---------- */

function RouteFallback({ path }: { path: GeoPoint[] }) {
  const points = useMemo(() => {
    if (path.length < 2) return null;
    const W = 320;
    const H = 320;
    const pad = 40;
    const xs = path.map((p) => p.lng);
    const ys = path.map((p) => p.lat);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = maxX - minX || 1;
    const spanY = maxY - minY || 1;
    return path
      .map((p) => {
        const x = pad + ((p.lng - minX) / spanX) * (W - pad * 2);
        const y = pad + (1 - (p.lat - minY) / spanY) * (H - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [path]);

  if (!points) return <Icon name="paw" size={64} color={colors.green500} />;
  return (
    <Svg width="80%" height="60%" viewBox="0 0 320 320">
      <SvgPolyline points={points} fill="none" stroke={colors.green500} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}

/* ---------- 헬퍼 ---------- */

function formatDuration(totalS: number): string {
  const h = Math.floor(totalS / 3600);
  const m = Math.floor((totalS % 3600) / 60);
  const s = totalS % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** 두 좌표 사이 거리(m) — Haversine. */
function haversineM(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EAF3EC' },
  fallback: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  permText: { fontSize: 14, color: colors.text400, textAlign: 'center', paddingHorizontal: spacing.xxl },

  statPill: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    ...(shadow.card as object),
  },
  statCol: { alignItems: 'center', gap: 2, minWidth: 92 },
  statValue: { fontSize: 30, fontWeight: '800', color: colors.text900, lineHeight: 34 },
  statLabel: { fontSize: 12, color: colors.text400 },
  statDivider: { width: 1, height: 36, backgroundColor: '#D8E5DC' },

  pausedBadge: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: colors.text900,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
  },
  pausedText: { fontSize: 13, fontWeight: '700', color: colors.white },

  controls: { position: 'absolute', left: spacing.lg, right: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md + 2 },
  pauseBtn: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...(shadow.card as object),
  },
  endBtn: {
    flex: 1,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: '#FF7043',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...(shadow.primary as object),
    shadowColor: '#FF7043',
  },
  endFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.22)' },
  endText: { fontSize: 17, fontWeight: '800', color: colors.white },
});
