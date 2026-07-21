import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polyline } from 'react-native-svg';
import { Icon, PawLogo, Text, TitleHeader, useToast } from '@/components';
import { LoginSheet } from '@/features/auth';
import { dogService, type Dog } from '@/features/dog';
import { walkService, type Walk, type WalkCondition } from '@/features/walk';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const EMPTY_CONDITION: WalkCondition = { pee: 0, poo: 0, note: '' };

// 첫 산책 완료 후 로그인 유도 시트는 세션당 1회만 (게스트 → 가입 유도)
let loginPromptedThisSession = false;

/**
 * S7 산책 완료 / 상세 — 완료 직후와 기록 상세 겸용.
 * 발도장 히어로 + 경로 카드 + 통계(거리/시간/소모) + 오늘 컨디션(선택 입력) + 사진/공유.
 * 오늘 컨디션은 디자인 S7 프레임대로 화면 인라인. 변경 즉시 walkService.update 로 저장.
 */
export function WalkDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [walk, setWalk] = useState<Walk | null | undefined>(undefined); // undefined=로딩, null=없음
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [condition, setCondition] = useState<WalkCondition>(EMPTY_CONDITION);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [w, ds, all] = await Promise.all([
        id ? walkService.get(id) : undefined,
        dogService.list(),
        walkService.list(),
      ]);
      if (!active) return;
      setWalk(w ?? null);
      setDogs(ds);
      if (w?.condition) setCondition({ ...EMPTY_CONDITION, ...w.condition });
      // 첫 산책(총 1건) 완료 직후 → 로그인 유도 시트 1회
      if (w && all.length === 1 && !loginPromptedThisSession) {
        loginPromptedThisSession = true;
        setShowLogin(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  // 컨디션 변경 → 로컬 저장(fire-and-forget)
  const persist = useCallback(
    (next: WalkCondition) => {
      setCondition(next);
      if (id) void walkService.update(id, { condition: next });
    },
    [id]
  );

  const dogLabel = useMemo(() => {
    if (!walk) return '';
    const names = walk.dogIds.map((did) => dogs.find((d) => d.id === did)?.name).filter(Boolean);
    return names.join(', ');
  }, [walk, dogs]);

  const onShare = () => {
    if (!walk) return;
    const km = (walk.distanceM / 1000).toFixed(1);
    const who = dogLabel || '우리 강아지';
    void Share.share({ message: `${who}와 ${km}km 산책 완료! 🐾 오늘도 뽀독뽀독 #뽀독` });
  };

  if (walk === undefined) {
    return (
      <View style={styles.root}>
        <TitleHeader title="산책 상세" onBack={() => router.back()} />
      </View>
    );
  }

  if (walk === null) {
    return (
      <View style={styles.root}>
        <TitleHeader title="산책 상세" onBack={() => router.back()} />
        <View style={styles.notFound}>
          <Icon name="paw" size={40} color={colors.textDisabled} />
          <Text style={styles.notFoundText}>산책 기록을 찾을 수 없어요</Text>
        </View>
      </View>
    );
  }

  const km = (walk.distanceM / 1000).toFixed(1);
  const min = Math.max(1, Math.round(walk.durationS / 60));
  const kcal = estimateKcal(walk.distanceM);

  return (
    <View style={styles.root}>
      <TitleHeader title="산책 상세" onBack={() => router.back()} showBell bellBadge onBellPress={() => {}} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      >
        {/* 히어로 — 완료의 감정 피크 */}
        <View style={styles.hero}>
          <StampPaw />
          <Text style={styles.heroTitle}>오늘도 뽀독 완료</Text>
          <Text style={styles.heroSub}>
            {formatDateTime(walk.startedAt)}
            {dogLabel ? ` · ${dogLabel}` : ''}
          </Text>
        </View>

        {/* 경로 카드 (지도는 S6에서 — 여기선 기록된 좌표를 발도장 라인으로) */}
        <View style={styles.routeCard}>
          <RoutePath path={walk.path} />
        </View>

        {/* 통계 (딥그린) */}
        <View style={styles.statsCard}>
          <Stat value={`${km}km`} label="거리" />
          <Stat value={`${min}분`} label="시간" />
          <Stat value={`${kcal}kcal`} label="소모" />
        </View>

        {/* 오늘 컨디션 · 선택 입력 */}
        <View style={styles.conditionBlock}>
          <Text style={styles.conditionTitle}>오늘 컨디션 · 선택 입력</Text>
          <View style={styles.stepperRow}>
            <ConditionStepper
              icon="drop"
              iconColor={CONDITION_ICON_COLOR.pee}
              label="소변"
              value={condition.pee}
              onChange={(pee) => persist({ ...condition, pee })}
            />
            <ConditionStepper
              icon="poop"
              iconColor={CONDITION_ICON_COLOR.poo}
              label="대변"
              value={condition.poo}
              onChange={(poo) => persist({ ...condition, poo })}
            />
          </View>
          <TextInput
            value={condition.note}
            onChangeText={(note) => setCondition((c) => ({ ...c, note }))}
            onBlur={() => persist(condition)}
            placeholder="특이사항을 메모해보세요 (선택)"
            placeholderTextColor={colors.textDisabled}
            style={styles.memo}
            multiline
            numberOfLines={4}
            maxLength={200}
          />
        </View>

        {/* 사진 / 공유 */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => toast.show('사진 첨부는 곧 준비돼요', { emoji: '🐾' })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionBtn, styles.actionGhost, pressed && styles.pressed]}
          >
            <Icon name="camera" size={18} color={colors.green700} />
            <Text style={styles.actionGhostText}>사진 추가</Text>
          </Pressable>
          <Pressable
            onPress={onShare}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionBtn, styles.actionPrimary, pressed && styles.pressed]}
          >
            <Icon name="send" size={18} color={colors.white} />
            <Text style={styles.actionPrimaryText}>공유하기</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* S1b 간편가입 유도 — 첫 산책 완료 후. 실제 인증은 백엔드 연동 후라 지금은 안내 */}
      <LoginSheet
        visible={showLogin}
        dogName={dogLabel || undefined}
        onClose={() => setShowLogin(false)}
        onLogin={() => {
          setShowLogin(false);
          toast.show('로그인은 곧 준비돼요', { emoji: '🐾' });
        }}
      />
    </View>
  );
}

/* ---------- 히어로 발도장 (완료 스탬프 등장) ---------- */

function StampPaw() {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: 1100,
      easing: Easing.bezier(0.3, 0.6, 0.4, 1),
      useNativeDriver: true,
    }).start();
  }, [t]);
  const scale = t.interpolate({ inputRange: [0, 0.55, 0.75, 1], outputRange: [1.6, 0.94, 1.04, 1] });
  const opacity = t.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 1, 1] });
  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      {/* 디자인 S7 히어로 = 잎 달린 브랜드 발도장(54) */}
      <PawLogo size={56} />
    </Animated.View>
  );
}

/* ---------- 경로 라인 ---------- */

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

/* ---------- 통계 셀 ---------- */

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ---------- 컨디션 스텝퍼 ---------- */

/** 컨디션 아이콘 고정 색 — 소변=파랑/대변=갈색(디자인 색 코드). */
const CONDITION_ICON_COLOR = { pee: '#4A90D9', poo: '#A66B42' } as const;

function ConditionStepper({
  icon,
  iconColor,
  label,
  value,
  onChange,
}: {
  icon: 'drop' | 'poop';
  iconColor: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.stepperCard}>
      <View style={styles.stepperLabel}>
        <Icon name={icon} size={18} color={iconColor} />
        <Text style={styles.stepperLabelText}>{label}</Text>
      </View>
      <View style={styles.stepperControls}>
        <Pressable
          onPress={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`${label} 줄이기`}
          style={[styles.stepperBtn, value <= 0 && styles.stepperBtnOff]}
        >
          <Text style={styles.stepperSign}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue}>{value}</Text>
        <Pressable
          onPress={() => onChange(value + 1)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`${label} 늘리기`}
          style={styles.stepperBtn}
        >
          <Text style={styles.stepperSign}>＋</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- 헬퍼 ---------- */

/** "2026년 7월 13일 오후 6:24" */
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const h24 = d.getHours();
  const ampm = h24 < 12 ? '오전' : '오후';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${ampm} ${h12}:${mm}`;
}

/** 소모 칼로리 대략 추정 — 거리 기반(정밀 값 아님, 표시용). 서버 단계에서 체중·시간 반영 예정. */
function estimateKcal(distanceM: number): number {
  return Math.round((distanceM / 1000) * 55);
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xs, gap: spacing.lg + 2 },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  notFoundText: { fontSize: 15, color: colors.text400 },

  // 히어로
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  // Jua 는 상하 여백이 커서 lineHeight 를 넉넉히 줘야 한글이 라인박스에 안 잘림
  heroTitle: { fontFamily: fontFamily.brand, fontSize: 24, lineHeight: 34, color: colors.green700 },
  heroSub: { fontSize: 13, color: colors.text400 },

  // 경로 카드 — 지도(react-native-maps)는 S6. 지금은 지도풍 옅은 배경 + 경로 라인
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

  // 통계 (딥그린)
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

  // 오늘 컨디션
  conditionBlock: { gap: 10 },
  conditionTitle: { fontSize: 14, fontWeight: '700', color: colors.text900 },
  stepperRow: { flexDirection: 'row', gap: 10 },
  stepperCard: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepperLabelText: { fontSize: 14, fontWeight: '600', color: colors.text900 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
  stepperBtn: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnOff: { opacity: 0.4 },
  stepperSign: { fontSize: 16, fontWeight: '800', color: colors.green700, lineHeight: 20 },
  stepperValue: { minWidth: 16, fontSize: 16, fontWeight: '800', color: colors.text900, textAlign: 'center' },

  memo: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    fontFamily: 'Pretendard-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text900,
    minHeight: 96, // 여러 줄 textarea 느낌 (multiline 이라 내용 늘면 자동 확장)
    textAlignVertical: 'top',
  },

  // 사진 / 공유
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1,
    height: 52,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  actionGhost: { backgroundColor: colors.green100 },
  actionGhostText: { fontSize: 15, fontWeight: '700', color: colors.green700 },
  actionPrimary: { backgroundColor: colors.green500, ...(shadow.primary as object) },
  actionPrimaryText: { fontSize: 15, fontWeight: '700', color: colors.white },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
});
