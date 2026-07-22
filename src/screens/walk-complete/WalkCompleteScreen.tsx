import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, PawLogo, Text, TitleHeader, useToast } from '@/components';
import { LoginSheet } from '@/features/auth';
import { dogService, type Dog } from '@/features/dog';
import {
  CONDITION_ICON_COLOR,
  RouteCard,
  WalkStatsCard,
  formatDateTime,
  walkService,
  type Walk,
  type WalkCondition,
} from '@/features/walk';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const EMPTY_CONDITION: WalkCondition = { pee: 0, poo: 0, note: '' };

// 첫 산책 완료 후 로그인 유도 시트는 세션당 1회만 (게스트 → 가입 유도)
let loginPromptedThisSession = false;

/**
 * S7 산책 완료 — S6 산책 중 → 종료 직후 만나는 화면(저장 전 컨디션 입력).
 * 발도장 히어로 + 경로 카드 + 통계 + 오늘 컨디션(선택 입력) + [사진 추가 | 산책 완료].
 * `mode=edit` 이면 기록 상세(S7-2)의 "편집" 진입 — 히어로/벨 없이 같은 필드를 고치고 "저장"으로 복귀.
 * 컨디션·메모는 변경 즉시 walkService.update 로 로컬 저장.
 */
export function WalkCompleteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const isEdit = mode === 'edit';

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
      // 첫 산책(총 1건) 완료 직후 → 로그인 유도 시트 1회 (편집 진입에서는 안 뜸)
      if (!isEdit && w && all.length === 1 && !loginPromptedThisSession) {
        loginPromptedThisSession = true;
        setShowLogin(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  // 컨디션 변경 → 로컬 저장(fire-and-forget)
  const persist = useCallback(
    (next: WalkCondition) => {
      setCondition(next);
      if (id) void walkService.update(id, { condition: next });
    },
    [id]
  );

  const dogLabel = walk ? walk.dogIds.map((did) => dogs.find((d) => d.id === did)?.name).filter(Boolean).join(', ') : '';

  const onFinish = () => {
    persist(condition); // 메모 마지막 입력 확정 저장
    if (isEdit) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  if (walk == null) {
    return (
      <View style={styles.root}>
        <TitleHeader
          title={isEdit ? '산책 편집' : '산책 완료'}
          onBack={() => (isEdit ? router.back() : router.replace('/(tabs)'))}
        />
        {walk === null ? (
          <View style={styles.notFound}>
            <Icon name="paw" size={40} color={colors.textDisabled} />
            <Text style={styles.notFoundText}>산책 기록을 찾을 수 없어요</Text>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <TitleHeader
        title={isEdit ? '산책 편집' : '산책 완료'}
        onBack={() => (isEdit ? router.back() : router.replace('/(tabs)'))}
        showBell={!isEdit}
        bellBadge={!isEdit}
        onBellPress={() => router.push('/notifications')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      >
        {/* 히어로 — 완료의 감정 피크 (편집 진입에서는 생략) */}
        {isEdit ? null : (
          <View style={styles.hero}>
            <StampPaw />
            <Text style={styles.heroTitle}>오늘도 뽀독 완료</Text>
            <Text style={styles.heroSub}>
              {formatDateTime(walk.startedAt)}
              {dogLabel ? ` · ${dogLabel}` : ''}
            </Text>
          </View>
        )}

        <RouteCard path={walk.path} />
        <WalkStatsCard walk={walk} />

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

        {/* 사진 추가 / 산책 완료(저장) */}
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
            onPress={onFinish}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionBtn, styles.actionPrimary, pressed && styles.pressed]}
          >
            {isEdit ? null : <PawLogo size={16} variant="white" />}
            <Text style={styles.actionPrimaryText}>{isEdit ? '저장' : '산책 완료'}</Text>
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
      {/* 디자인 S7 히어로 = 잎 달린 브랜드 발도장 */}
      <PawLogo size={56} />
    </Animated.View>
  );
}

/* ---------- 컨디션 스텝퍼 ---------- */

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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.lg + 2 },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  notFoundText: { fontSize: 15, color: colors.text400 },

  // 히어로
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  // Jua 는 상하 여백이 커서 lineHeight 를 넉넉히 줘야 한글이 라인박스에 안 잘림
  heroTitle: { fontFamily: fontFamily.brand, fontSize: 24, lineHeight: 34, color: colors.green700 },
  heroSub: { fontSize: 13, color: colors.text400 },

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

  // 사진 / 완료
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
