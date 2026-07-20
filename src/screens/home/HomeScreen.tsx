import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, MainHeader, Text } from '@/components';
import { dogService } from '@/features/dog';
import { walkService } from '@/features/walk';
import { colors, fontFamily, radius, shadow, spacing } from '@/theme';

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const;

type FloatingPawProps = {
  size: number;
  duration: number;
  delay: number;
  style: object;
};

/** CTA 배경에서 아래→위로 떠오르며 페이드하는 발도장 (디자인 pawFloat 키프레임). */
function FloatingPaw({ size, duration, delay, style }: FloatingPawProps) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [t, duration, delay]);

  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [30, -190] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '10deg'] });
  const opacity = t.interpolate({ inputRange: [0, 0.12, 0.85, 1], outputRange: [0, 0.14, 0.14, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute' }, style, { opacity, transform: [{ translateY }, { rotate }] }]}
    >
      <Icon name="paw" size={size} color={colors.white} />
    </Animated.View>
  );
}

/** 이름에 주격 보조사 붙이기 — 받침 있으면 "이랑", 없으면 "랑" (예: 콩이→콩이랑, 두부→두부랑). */
function withRang(name: string): string {
  const code = name.charCodeAt(name.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return `${name}랑`; // 한글이 아니면 기본형
  const hasFinal = (code - 0xac00) % 28 !== 0;
  return name + (hasFinal ? '이랑' : '랑');
}

/** 이번 주(월~일) 각 요일 산책 여부 + 오늘 인덱스. startedAt 기준. */
function computeWeek(startTimes: string[]): { walked: boolean[]; count: number; todayIndex: number } {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  const todayIndex = (monday.getDay() + 6) % 7; // 월=0
  monday.setDate(monday.getDate() - todayIndex);

  const walked = new Array(7).fill(false);
  for (const iso of startTimes) {
    const dayIndex = Math.floor((new Date(iso).setHours(0, 0, 0, 0) - monday.getTime()) / 86_400_000);
    if (dayIndex >= 0 && dayIndex < 7) walked[dayIndex] = true;
  }
  return { walked, count: walked.filter(Boolean).length, todayIndex };
}

/** S3 홈 — 앱의 얼굴. 인사 + 조언형 날씨 + 큰 산책 시작 CTA + 이번 주 발도장. */
export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [dogName, setDogName] = useState<string | null>(null);
  const [week, setWeek] = useState(() => computeWeek([]));

  // 탭 진입/복귀마다 최신 강아지·산책 데이터 반영 (등록·산책 완료 후 갱신)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [dogs, walks] = await Promise.all([dogService.list(), walkService.list()]);
        if (!active) return;
        setDogName(dogs[0]?.name ?? null);
        setWeek(computeWeek(walks.map((w) => w.startedAt)));
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const greeting = dogName ? `${withRang(dogName)} 오늘,` : '오늘도,';

  return (
    <View style={styles.root}>
      <MainHeader title="홈" showBell bellBadge onBellPress={() => {}} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}
      >
        {/* 인사 + 조언형 날씨 */}
        <View style={styles.greetBlock}>
          <Text style={styles.greetTitle}>{greeting}</Text>
          <View style={styles.weatherPill}>
            <Icon name="sun" size={16} color={colors.green700} />
            <Text style={styles.weatherText}>산책하기 딱 좋은 날이에요</Text>
          </View>
        </View>

        {/* 산책 시작 — 화면의 주인공 */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="산책 시작"
          onPress={() => router.push('/walk/active')}
          style={({ pressed }) => pressed && styles.ctaPressed}
        >
          <LinearGradient
            colors={['#3DA35D', '#2E8B4E']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.cta}
          >
            <View style={styles.ctaWatermark} pointerEvents="none">
              <Icon name="paw" size={120} color={colors.white} />
            </View>
            <FloatingPaw size={34} duration={9000} delay={0} style={{ left: 24, bottom: -10 }} />
            <FloatingPaw size={26} duration={11000} delay={3500} style={{ left: '50%', bottom: -14 }} />
            <FloatingPaw size={30} duration={10000} delay={6000} style={{ right: 36, bottom: -10 }} />
            <View style={styles.ctaIconCircle}>
              <Icon name="paw" size={40} color={colors.white} />
            </View>
            <Text variant="brandTitle" color={colors.white} style={styles.ctaTitle}>
              산책 시작
            </Text>
            <Text style={styles.ctaHint}>탭하면 바로 기록이 시작돼요</Text>
          </LinearGradient>
        </Pressable>

        {/* 이번 주 발도장 */}
        <View style={styles.weekCard}>
          <View style={styles.weekHeader}>
            <Text style={styles.weekTitle}>이번 주 발도장</Text>
            <Text style={styles.weekCount}>{week.count} / 7</Text>
          </View>
          <View style={styles.weekRow}>
            {WEEKDAYS.map((label, i) => {
              const walked = week.walked[i];
              const isToday = i === week.todayIndex;
              return (
                <View key={label} style={styles.dayCol}>
                  <View
                    style={[
                      styles.dot,
                      walked ? styles.dotWalked : styles.dotEmpty,
                      isToday && !walked ? styles.dotToday : null,
                    ]}
                  >
                    {walked ? <Icon name="paw" size={18} color={colors.white} /> : null}
                  </View>
                  <Text style={styles.dayLabel}>{label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xs, gap: spacing.xl },

  greetBlock: { gap: spacing.md, paddingTop: spacing.md },
  // lineHeight 미지정 시 볼드 한글 상단이 라인 박스에 잘림 → 1.35배 확보
  greetTitle: { fontSize: 26, lineHeight: 35, fontWeight: '800', color: colors.text900 },
  weatherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: colors.green100,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
  },
  weatherText: { fontSize: 14, fontWeight: '600', color: colors.green700 },

  cta: {
    borderRadius: 28,
    paddingVertical: 32,
    paddingHorizontal: spacing.xxl,
    alignItems: 'center',
    gap: spacing.lg,
    overflow: 'hidden',
    ...(shadow.primary as object),
  },
  ctaPressed: { opacity: 0.95, transform: [{ scale: 0.99 }] },
  ctaWatermark: { position: 'absolute', top: -30, right: -20, opacity: 0.14 },
  ctaIconCircle: {
    width: 74,
    height: 74,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTitle: { fontFamily: fontFamily.brand, fontSize: 26 },
  ctaHint: { fontSize: 13, color: '#DFF3E5' },

  weekCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: spacing.md + 2,
  },
  weekHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weekTitle: { fontSize: 15, fontWeight: '700', color: colors.text900 },
  weekCount: { fontSize: 13, color: colors.text400 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: spacing.xs + 2 },
  dot: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotWalked: { backgroundColor: colors.green500 },
  dotEmpty: { backgroundColor: colors.green050 },
  dotToday: { borderWidth: 2, borderColor: '#9FCCAD', borderStyle: 'dashed' },
  dayLabel: { fontSize: 11, color: colors.text400 },
});
