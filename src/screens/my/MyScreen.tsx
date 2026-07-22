import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Icon, MainHeader, Text, useToast, type IconName } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import { walkService, type Walk } from '@/features/walk';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const DAY_MS = 86_400_000;
const startOfDay = (ms: number) => new Date(new Date(ms).setHours(0, 0, 0, 0)).getTime();

/** S5 나의 뽀독 — 강아지 프로필 + 누적 통계 + 구독 프로모 + 설정 메뉴. */
export function MyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const [dogs, setDogs] = useState<Dog[]>([]);
  const [walks, setWalks] = useState<Walk[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [d, w] = await Promise.all([dogService.list(), walkService.list()]);
        if (!active) return;
        setDogs(d);
        setWalks(w);
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const stats = useMemo(() => computeStats(walks), [walks]);

  // 서버 연동 전까지는 안내 토스트 (알림/구독/문의/계정·편집은 백엔드 단계에서 구현)
  const soon = (what: string) => toast.show(`${what}은 곧 준비돼요`, { emoji: '🐾' });

  return (
    <View style={styles.root}>
      <MainHeader title="나의 뽀독" showBell bellBadge onBellPress={() => router.push('/notifications')} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}
      >
        {/* 강아지 프로필 카드 — 게스트는 최초 1마리(dogService가 단일 강아지 보장). map은 다견(계정 연동 후) 대비 */}
        {dogs.length > 0 ? (
          dogs.map((dog) => (
            <View key={dog.id} style={styles.profileCard}>
              <View style={styles.avatar}>
                <DogFace size={40} />
              </View>
              <View style={styles.profileBody}>
                <Text style={styles.dogName}>{dog.name}</Text>
                <Text style={styles.dogMeta}>{dogSummary(dog)}</Text>
              </View>
              <Pressable
                onPress={() => router.push(`/dog/${dog.id}/edit`)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.editPill, pressed && styles.pressedSoft]}
              >
                <Text style={styles.editText}>편집</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <Pressable
            onPress={() => router.push('/register')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.profileCard, pressed && styles.pressedSoft]}
          >
            <View style={styles.avatar}>
              <Icon name="dog" size={30} color={colors.green700} />
            </View>
            <View style={styles.profileBody}>
              <Text style={styles.dogName}>강아지를 등록해 주세요</Text>
              <Text style={styles.dogMeta}>이름·견종만 있으면 30초면 끝나요</Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.textDisabled} />
          </Pressable>
        )}

        {/* 누적 통계 3칸 */}
        <View style={styles.statRow}>
          <StatCell value={String(stats.totalWalks)} label="총 산책" />
          <StatCell value={stats.totalKm} unit="km" label="누적 거리" />
          <StatCell value={String(stats.streak)} label="연속일" />
        </View>

        {/*
          [MVP 이후 보류] 뽀독 플러스 프로모 — 구독/결제는 방향(가격·경계) 확정 후 출시 직전에 붙인다(PLAN F3).
          지금은 화면에서 제외. 복구 시 아래 블록 주석 해제 + styles.promo* 재사용.

        <Pressable
          onPress={() => soon('뽀독 플러스')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.promo, pressed && styles.pressedSoft]}
        >
          <View style={styles.promoBody}>
            <Text style={styles.promoTitle}>뽀독 플러스</Text>
            <Text style={styles.promoDesc}>전체 기록 보관 · 광고 제거 · 다견 지원</Text>
          </View>
          <View style={styles.promoCta}>
            <Text style={styles.promoCtaText}>시작하기</Text>
          </View>
        </Pressable>
        */}

        {/* 설정 메뉴 */}
        <View style={styles.menu}>
          {/*
            TODO(계정 연동 후): "강아지 추가" → 최초 등록과 동일한 등록 모달 오픈(다견).
            - 조건: 계정 연동됨(로그인/인증 백엔드 붙은 뒤). 게스트는 지금처럼 1마리 유지 + 안내.
            - 구현: onPress 를 `authSession.isLinked() ? router.push('/register') : soon('강아지 추가')` 로,
              동시에 dogService 의 GUEST_MAX_DOGS 캡도 연동 시 완화. 지금은 인증 상태가 없어 항상 게스트라 안내만.
          */}
          <MenuRow icon="plus" label="강아지 추가" onPress={() => soon('강아지 추가')} />
          <MenuRow icon="bell" label="알림 설정" value="켜짐" onPress={() => router.push('/notifications/settings')} />
          {/* [MVP 이후 보류] 구독 관리 — 결제 붙일 때 복구:
          <MenuRow icon="credit-card" label="구독 관리" value="무료" onPress={() => soon('구독 관리')} /> */}
          <MenuRow icon="chat" label="문의하기" onPress={() => router.push('/inquiry')} />
          <MenuRow icon="gear" label="계정 관리" onPress={() => router.push('/account')} last />
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- 통계 카드 ---------- */

function StatCell({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statValue}>
        {value}
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ---------- 메뉴 행 ---------- */

function MenuRow({
  icon,
  label,
  value,
  onPress,
  last,
}: {
  icon: IconName;
  label: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && styles.pressedSoft]}
    >
      <View style={styles.menuIcon}>
        <Icon name={icon} size={18} color={colors.green700} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      {value ? <Text style={styles.menuValue}>{value}</Text> : null}
      <Icon name="chevron-right" size={18} color={colors.textDisabled} />
    </Pressable>
  );
}

/* ---------- 강아지 아바타 일러스트 (디자인 S5 프레임 그대로) ---------- */

function DogFace({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Ellipse cx={32} cy={40} rx={17} ry={15} fill="#C98A5E" />
      <Ellipse cx={32} cy={45} rx={9} ry={8} fill="#F2D9C2" />
      <Path d="M14 20 Q10 34 20 34 Q22 24 24 22 Z" fill="#A66B42" />
      <Path d="M50 20 Q54 34 44 34 Q42 24 40 22 Z" fill="#A66B42" />
      <Circle cx={26} cy={38} r={2.4} fill="#3A2A1E" />
      <Circle cx={38} cy={38} r={2.4} fill="#3A2A1E" />
      <Ellipse cx={32} cy={44} rx={3} ry={2.2} fill="#3A2A1E" />
    </Svg>
  );
}

/* ---------- 헬퍼 ---------- */

/** "푸들 · 3살 · 5.2kg" — 있는 정보만 가운뎃점으로 연결. */
function dogSummary(dog: Dog): string {
  const parts: string[] = [];
  if (dog.breed) parts.push(dog.breed);
  const age = ageFromISO(dog.birthday);
  if (age !== null) parts.push(`${age}살`);
  if (dog.weightKg != null) parts.push(`${dog.weightKg}kg`);
  return parts.join(' · ') || '정보를 채워주세요';
}

function ageFromISO(iso?: string): number | null {
  if (!iso) return null;
  const b = new Date(iso);
  if (Number.isNaN(b.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const hadBirthday =
    now.getMonth() > b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
  if (!hadBirthday) age -= 1;
  return Math.max(0, age);
}

function computeStats(walks: Walk[]): { totalWalks: number; totalKm: string; streak: number } {
  const totalWalks = walks.length;
  const totalM = walks.reduce((sum, w) => sum + w.distanceM, 0);
  const totalKm = (totalM / 1000).toFixed(totalM >= 100_000 ? 0 : 1);

  // 연속일: 오늘부터 하루씩 거슬러 올라가며 산책이 있는 날을 센다.
  const walkedDays = new Set(walks.map((w) => startOfDay(+new Date(w.startedAt))));
  let streak = 0;
  let cursor = startOfDay(Date.now());
  while (walkedDays.has(cursor)) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return { totalWalks, totalKm, streak };
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.lg + 2 },
  pressedSoft: { opacity: 0.96, transform: [{ scale: 0.995 }] },

  // 프로필 카드
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileBody: { flex: 1, gap: 3 },
  dogName: { fontSize: 19, fontWeight: '800', color: colors.text900 },
  dogMeta: { fontSize: 13, color: colors.text400 },
  editPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  editText: { fontSize: 13, fontWeight: '700', color: colors.green700 },

  // 통계 3칸
  statRow: { flexDirection: 'row', gap: 10 },
  statCell: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: { fontFamily: fontFamily.brand, fontSize: 24, color: colors.green700 },
  statUnit: { fontFamily: fontFamily.brand, fontSize: 13, color: colors.text400 },
  statLabel: { fontSize: 12, color: colors.text400 },

  // 뽀독 플러스 프로모
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.coral,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    ...(shadow.primary as object),
    shadowColor: colors.coral,
  },
  promoBody: { flex: 1, gap: spacing.xs },
  promoTitle: { fontFamily: fontFamily.brand, fontSize: 18, color: colors.white },
  promoDesc: { fontSize: 13, color: '#FFEDE6', lineHeight: 13 * 1.5 },
  promoCta: { backgroundColor: colors.white, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 16 },
  promoCtaText: { fontSize: 14, fontWeight: '800', color: '#FF7043' },

  // 설정 메뉴
  menu: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
    paddingVertical: spacing.lg,
    paddingHorizontal: 18,
  },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.green050 },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text900 },
  menuValue: { fontSize: 13, color: colors.text400 },
});
