import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polyline } from 'react-native-svg';
import { Icon, MainHeader, Text } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import { walkService, type Walk } from '@/features/walk';
import { colors, radius, shadow, spacing } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;
const CAL_ROWS = 6; // 월마다 높이가 바뀌지 않게 항상 6주로 고정
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** S4 기록 — 월 캘린더(발도장) + 날짜별/최근 산책 리스트. 항목 탭 → S7 상세. */
export function RecordsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;

  const [walks, setWalks] = useState<Walk[]>([]);
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [dogFilter, setDogFilter] = useState<string | 'all'>('all');
  const [view, setView] = useState({ year: curY, month: curM }); // month 1~12
  const [selectedDay, setSelectedDay] = useState<number | null>(null); // view 월 내 선택된 '일'

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [w, d] = await Promise.all([walkService.list(), dogService.list()]);
        if (!active) return;
        setWalks(w);
        setDogs(d);
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const dogName = useMemo(() => new Map(dogs.map((d) => [d.id, d.name])), [dogs]);
  const firstDogName = dogs[0]?.name ?? '아이';

  const byDog = useMemo(
    () => (dogFilter === 'all' ? walks : walks.filter((w) => w.dogIds.includes(dogFilter))),
    [walks, dogFilter]
  );

  // 이번(view) 달 산책한 '일' 집합
  const walkedDays = useMemo(() => {
    const set = new Set<number>();
    for (const w of byDog) {
      const d = new Date(w.startedAt);
      if (d.getFullYear() === view.year && d.getMonth() + 1 === view.month) set.add(d.getDate());
    }
    return set;
  }, [byDog, view]);

  // 리스트: 날짜 선택 시 그 날, 아니면 최근 전체 (모두 최신순)
  const listWalks = useMemo(() => {
    const sorted = [...byDog].sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt));
    if (selectedDay === null) return sorted;
    return sorted.filter((w) => {
      const d = new Date(w.startedAt);
      return d.getFullYear() === view.year && d.getMonth() + 1 === view.month && d.getDate() === selectedDay;
    });
  }, [byDog, selectedDay, view]);

  const isCurrentMonth = view.year === curY && view.month === curM;

  const shiftMonth = useCallback(
    (delta: number) =>
      setView(({ year, month }) => {
        let y = year;
        let m = month + delta;
        if (m < 1) { y -= 1; m = 12; }
        if (m > 12) { y += 1; m = 1; }
        if (y > curY || (y === curY && m > curM)) return { year, month }; // 미래 달로는 못 감
        setSelectedDay(null); // 달 바뀌면 선택 해제
        return { year: y, month: m };
      }),
    [curY, curM]
  );

  // 좌우 스와이프로 월 전환
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderRelease: (_, g) => {
          if (g.dx > 44) shiftMonth(-1);
          else if (g.dx < -44) shiftMonth(1);
        },
      }),
    [shiftMonth]
  );

  const listTitle = selectedDay === null ? '최근 산책' : `${view.month}월 ${selectedDay}일`;

  // 전체 산책 0건 → S15 풀스크린 빈 상태
  if (walks.length === 0) {
    return (
      <View style={styles.root}>
        <MainHeader title="기록" showBell onBellPress={() => router.push('/notifications')} />
        <View style={styles.emptyFull}>
          <View style={styles.emptyBigCircle}>
            <Icon name="paw" size={56} color={colors.green500} />
          </View>
          <View style={styles.emptyTexts}>
            <Text style={styles.emptyTitle}>아직 발도장이 없어요</Text>
            <Text style={styles.emptyDesc}>
              첫 산책을 마치면 이곳에{'\n'}
              {firstDogName}의 발자국이 쌓여요
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/walk/active')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.9 }]}
          >
            <Icon name="paw" size={18} color={colors.white} />
            <Text style={styles.startBtnText}>첫 산책 시작하기</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <MainHeader title="기록" showBell bellBadge onBellPress={() => router.push('/notifications')} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}
      >
        {/* 월 캘린더 (좌우 스와이프로 전환) */}
        <View style={styles.card} {...pan.panHandlers}>
          <View style={styles.calHeader}>
            <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} style={styles.calNav}>
              <Icon name="chevron-back" size={18} color={colors.textDisabled} />
            </Pressable>
            <Text style={styles.calTitle}>
              {view.year}년 {view.month}월
            </Text>
            <Pressable
              onPress={() => shiftMonth(1)}
              hitSlop={10}
              style={[styles.calNav, isCurrentMonth && styles.calNavDisabled]}
              disabled={isCurrentMonth}
            >
              <Icon name="chevron-right" size={18} color={colors.textDisabled} />
            </Pressable>
          </View>

          <CalendarGrid
            year={view.year}
            month={view.month}
            walkedDays={walkedDays}
            today={now}
            selectedDay={selectedDay}
            onSelectDay={(d) => setSelectedDay((prev) => (prev === d ? null : d))}
          />
        </View>

        {/* 리스트 헤더 (선택일 or 최근) + 강아지 필터 */}
        <View style={styles.listHeader}>
          <View style={styles.listTitleRow}>
            <Text style={styles.sectionTitle}>{listTitle}</Text>
            {selectedDay !== null ? (
              <Pressable onPress={() => setSelectedDay(null)} hitSlop={8}>
                <Text style={styles.clearText}>전체 보기</Text>
              </Pressable>
            ) : null}
          </View>
          {dogs.length > 1 ? (
            <View style={styles.filterRow}>
              <FilterPill label="전체" active={dogFilter === 'all'} onPress={() => setDogFilter('all')} />
              {dogs.map((d) => (
                <FilterPill key={d.id} label={d.name} active={dogFilter === d.id} onPress={() => setDogFilter(d.id)} />
              ))}
            </View>
          ) : null}
        </View>

        {listWalks.length === 0 ? (
          <View style={styles.emptyInline}>
            <Icon name="paw" size={24} color={colors.textDisabled} />
            <Text style={styles.emptyInlineText}>
              {selectedDay === null ? '산책 기록이 없어요' : '이 날은 발도장이 없어요'}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {listWalks.map((w) => (
              <WalkRow
                key={w.id}
                walk={w}
                dogLabel={w.dogIds.map((id) => dogName.get(id) ?? '강아지').join(', ')}
                onPress={() => router.push(`/walk/${w.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/* ---------- 캘린더 그리드 (항상 6주 고정) ---------- */

function CalendarGrid({
  year,
  month,
  walkedDays,
  today,
  selectedDay,
  onSelectDay,
}: {
  year: number;
  month: number;
  walkedDays: Set<number>;
  today: Date;
  selectedDay: number | null;
  onSelectDay: (day: number) => void;
}) {
  const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0=일
  const daysInMonth = new Date(year, month, 0).getDate();
  const isTodayMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  const todayMs = startOfDay(today);

  const total = CAL_ROWS * 7; // 42칸 고정
  const cells: (number | null)[] = Array.from({ length: total }, (_, i) => {
    const day = i - firstWeekday + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });

  return (
    <View>
      <View style={styles.grid}>
        {WEEKDAYS.map((w) => (
          <View key={w} style={styles.weekdayCell}>
            <Text style={styles.weekdayLabel}>{w}</Text>
          </View>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (day === null) return <View key={`e${i}`} style={styles.gridCell} />;
          const walked = walkedDays.has(day);
          const isToday = isTodayMonth && day === today.getDate();
          const isSelected = day === selectedDay;
          const isFuture = startOfDay(new Date(year, month - 1, day)) > todayMs;

          const content = walked ? (
            <Icon name="paw" size={16} color={isSelected ? colors.white : colors.green500} />
          ) : (
            <Text
              style={[
                styles.dayNum,
                isToday && styles.dayNumToday,
                isSelected && styles.dayNumSelected,
                isFuture && styles.dayNumFuture,
              ]}
            >
              {day}
            </Text>
          );

          return (
            <Pressable
              key={day}
              style={styles.gridCell}
              disabled={isFuture}
              onPress={() => onSelectDay(day)}
            >
              <View
                style={[
                  styles.dayDot,
                  walked && !isSelected && styles.dayWalked,
                  isToday && !isSelected && styles.dayToday,
                  isSelected && styles.daySelected,
                ]}
              >
                {content}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- 강아지 필터 칩 ---------- */

function FilterPill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.pill, active ? styles.pillOn : styles.pillOff]}
    >
      <Text style={styles.pillText} color={active ? colors.green700 : colors.text400}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ---------- 산책 리스트 항목 ---------- */

function WalkRow({ walk, dogLabel, onPress }: { walk: Walk; dogLabel: string; onPress: () => void }) {
  const km = (walk.distanceM / 1000).toFixed(1);
  const min = Math.max(1, Math.round(walk.durationS / 60));
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <RouteThumb path={walk.path} />
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{timeOfDayLabel(walk.startedAt)}</Text>
        <Text style={styles.rowSub}>
          {km}km · {min}분 · {dogLabel}
        </Text>
      </View>
      <Icon name="chevron-right" size={18} color={colors.textDisabled} />
    </Pressable>
  );
}

/** 경로 미니 썸네일 — 좌표가 있으면 폴리라인, 없으면 발도장 플레이스홀더. */
function RouteThumb({ path }: { path: Walk['path'] }) {
  const points = useMemo(() => {
    if (!path || path.length < 2) return null;
    const pad = 10;
    const size = 64;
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
        const x = pad + ((p.lng - minX) / spanX) * (size - pad * 2);
        const y = pad + (1 - (p.lat - minY) / spanY) * (size - pad * 2); // 위도 위로
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [path]);

  return (
    <View style={styles.thumb}>
      {points ? (
        <Svg width={64} height={64}>
          <Polyline
            points={points}
            fill="none"
            stroke={colors.green500}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </Svg>
      ) : (
        <Icon name="paw" size={26} color={colors.green500} />
      )}
    </View>
  );
}

/* ---------- 헬퍼 ---------- */

function timeOfDayLabel(iso: string): string {
  const h = new Date(iso).getHours();
  if (h < 11) return '아침 산책';
  if (h < 17) return '점심 산책';
  return '저녁 산책';
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.xl },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: spacing.md + 2,
  },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  calNav: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  calNavDisabled: { opacity: 0.3 },
  calTitle: { fontSize: 16, fontWeight: '800', color: colors.text900 },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekdayCell: { width: `${100 / 7}%`, alignItems: 'center', paddingBottom: spacing.xs },
  gridCell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  weekdayLabel: { fontSize: 11, color: colors.text400 },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayWalked: { backgroundColor: colors.green100 },
  dayToday: { borderWidth: 1.5, borderColor: colors.green500 },
  daySelected: { backgroundColor: colors.green500 },
  dayNum: { fontSize: 13, fontWeight: '500', color: colors.textDisabled },
  dayNumToday: { color: colors.green700, fontWeight: '800' },
  dayNumSelected: { color: colors.white, fontWeight: '800' },
  dayNumFuture: { opacity: 0.35 },

  listHeader: { gap: spacing.md },
  listTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text900 },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.green700 },
  filterRow: { flexDirection: 'row', gap: 6 },
  pill: { borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 12 },
  pillOn: { backgroundColor: colors.green100 },
  pillOff: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pillText: { fontSize: 12, fontWeight: '700' },

  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  rowPressed: { opacity: 0.96, transform: [{ scale: 0.995 }] },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: colors.green050,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: colors.text900 },
  rowSub: { fontSize: 13, color: colors.text400 },

  // 선택일/전체 0건 인라인 빈 상태
  emptyInline: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyInlineText: { fontSize: 14, color: colors.text400 },

  // S15 풀스크린 빈 상태
  emptyFull: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl, paddingHorizontal: 40, paddingBottom: 100 },
  emptyBigCircle: {
    width: 120,
    height: 120,
    borderRadius: radius.pill,
    backgroundColor: colors.green050,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTexts: { alignItems: 'center', gap: spacing.sm },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: colors.text900 },
  emptyDesc: { fontSize: 14, color: colors.text400, textAlign: 'center', lineHeight: 14 * 1.6 },
  startBtn: {
    height: 50,
    borderRadius: radius.lg,
    backgroundColor: colors.green500,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: 28,
    ...(shadow.primary as object),
  },
  startBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
});
