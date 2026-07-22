import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { Icon, Text } from '@/components';
import { colors, fontFamily, radius, spacing } from '@/theme';
import type { Walk } from '../service/types';

/** 컨디션 아이콘 고정 색 — 소변=파랑/대변=갈색(디자인 색 코드). S7·S7-2 공용. */
export const CONDITION_ICON_COLOR = { pee: '#4A90D9', poo: '#A66B42' } as const;

/* ---------- 경로 카드(지도풍 옅은 배경 + 발도장 그린 라인) ---------- */

/** 기록된 좌표를 발도장 그린 라인으로. 지도(react-native-maps)는 S6 전용. */
export function RouteCard({ path }: { path: Walk['path'] }) {
  return (
    <View style={styles.routeCard}>
      <RoutePath path={path} />
    </View>
  );
}

function RoutePath({ path }: { path: Walk['path'] }) {
  const points = useMemo(() => {
    if (!path || path.length < 2) return null;
    const W = 320;
    const H = 150;
    const pad = 20;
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

  if (!points) {
    return (
      <View style={styles.routeEmpty}>
        <Icon name="paw" size={40} color={colors.green500} />
        <Text style={styles.routeEmptyText}>경로가 기록되지 않았어요</Text>
      </View>
    );
  }
  return (
    <Svg width="100%" height={150} viewBox="0 0 320 150">
      <Polyline
        points={points}
        fill="none"
        stroke={colors.green500}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/* ---------- 통계 카드(딥그린) — 거리/시간/소모 ---------- */

export function WalkStatsCard({ walk }: { walk: Walk }) {
  const km = (walk.distanceM / 1000).toFixed(1);
  const min = Math.max(1, Math.round(walk.durationS / 60));
  const kcal = estimateKcal(walk.distanceM);
  return (
    <View style={styles.statsCard}>
      <Stat value={`${km}km`} label="거리" />
      <Stat value={`${min}분`} label="시간" />
      <Stat value={`${kcal}kcal`} label="소모" />
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ---------- 헬퍼 ---------- */

/** "2026년 7월 13일 오후 6:24" */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const h24 = d.getHours();
  const ampm = h24 < 12 ? '오전' : '오후';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${ampm} ${h12}:${mm}`;
}

/** 시작 시각으로 "아침/점심/저녁 산책" — S7-2 기록 상세의 제목. RecordsScreen 리스트와 동일 규칙. */
export function walkName(iso: string): string {
  const h = new Date(iso).getHours();
  if (h < 11) return '아침 산책';
  if (h < 17) return '점심 산책';
  return '저녁 산책';
}

/** 소모 칼로리 대략 추정 — 거리 기반(정밀 값 아님, 표시용). 서버 단계에서 체중·시간 반영 예정. */
export function estimateKcal(distanceM: number): number {
  return Math.round((distanceM / 1000) * 55);
}

const styles = StyleSheet.create({
  routeCard: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#EAF3EC',
    overflow: 'hidden',
    paddingVertical: spacing.xs,
  },
  routeEmpty: { height: 150, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  routeEmptyText: { fontSize: 13, color: colors.text400 },

  statsCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.green700,
    padding: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { fontFamily: fontFamily.brand, fontSize: 26, lineHeight: 34, color: colors.white },
  statLabel: { fontSize: 12, color: colors.onGreenMuted },
});
