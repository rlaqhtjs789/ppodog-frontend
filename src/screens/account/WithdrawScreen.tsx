import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ConfirmDialog, Icon, Text, TitleHeader, useToast } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import { walkService, type Walk } from '@/features/walk';
import { colors, radius, spacing } from '@/theme';

const DANGER = '#E45B45';

/**
 * S12 회원 탈퇴 (데이터 안내) — 계정 관리(S11)에서 진입.
 * 삭제될 데이터 안내 + 동의 체크 + [계속 산책 / 탈퇴하기] → 시트4 최종 확인 알럿.
 * 실제 탈퇴(계정 삭제)는 서버 필요 → 지금은 최종 확인 시 안내 토스트(백엔드 연동 후 실동작).
 */
export function WithdrawScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const [dog, setDog] = useState<Dog | null>(null);
  const [walks, setWalks] = useState<Walk[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void Promise.all([dogService.list(), walkService.list()]).then(([d, w]) => {
        if (!active) return;
        setDog(d[0] ?? null);
        setWalks(w);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const stats = useMemo(() => {
    const totalM = walks.reduce((sum, w) => sum + w.distanceM, 0);
    return { count: walks.length, km: (totalM / 1000).toFixed(totalM >= 100_000 ? 0 : 1) };
  }, [walks]);

  const dogName = dog?.name ?? '우리 아이';

  const onWithdraw = () => {
    setShowAlert(false);
    // 실제 계정 삭제는 인증/계정 백엔드 붙은 뒤(PLAN 6-1). 지금은 안내만.
    toast.show('회원 탈퇴는 곧 준비돼요', { emoji: '🐾' });
  };

  return (
    <View style={styles.root}>
      <TitleHeader title="회원 탈퇴" onBack={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* 히어로 */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Icon name="paw" size={44} color={colors.coral} />
          </View>
          <Text style={styles.heroTitle}>
            {dogName}와의 추억이{'\n'}모두 사라져요
          </Text>
          <Text style={styles.heroDesc}>
            탈퇴하면 아래 데이터가 <Text style={styles.heroDanger}>즉시 삭제</Text>되고{'\n'}복구할 수 없어요
          </Text>
        </View>

        {/* 삭제될 데이터 */}
        <View style={styles.dataCard}>
          <DataRow icon="paw" label={`산책 기록 ${stats.count}회 · ${stats.km}km`} />
          <DataRow icon="dog" label={`${dogName} 프로필`} />
        </View>

        {/* CSV 내보내기 안내 */}
        <View style={styles.exportBanner}>
          <Icon name="save" size={18} color={colors.green700} />
          <Text style={styles.exportText}>탈퇴 전에 산책 기록을 CSV로 내보낼 수 있어요</Text>
          <Pressable onPress={() => toast.show('데이터 내보내기는 곧 준비돼요', { emoji: '🐾' })}>
            <Text style={styles.exportCta}>내보내기</Text>
          </Pressable>
        </View>

        {/* 동의 체크 */}
        <Pressable
          onPress={() => setAgreed((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          style={styles.agreeRow}
        >
          <View style={[styles.checkbox, agreed ? styles.checkboxOn : styles.checkboxOff]}>
            {agreed ? <Icon name="check" size={12} color={DANGER} /> : null}
          </View>
          <Text style={styles.agreeText}>위 내용을 확인했고, 모든 데이터 삭제에 동의해요</Text>
        </Pressable>
      </ScrollView>

      {/* 하단 액션 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label={`${dogName}랑 계속 산책할래요`} fullWidth onPress={() => router.back()} />
        <Pressable
          onPress={() => setShowAlert(true)}
          disabled={!agreed}
          accessibilityRole="button"
          style={styles.withdrawBtn}
        >
          <Text style={[styles.withdrawText, !agreed && styles.withdrawTextDisabled]}>탈퇴하기</Text>
        </Pressable>
      </View>

      {/* 시트4 최종 확인 알럿 */}
      <ConfirmDialog
        visible={showAlert}
        icon="paw"
        title="정말 탈퇴할까요?"
        message={`${dogName}의 산책 ${stats.count}회, ${stats.km}km의 기록이\n지금 즉시 삭제되고 복구할 수 없어요`}
        cancelLabel="아니요, 남을래요"
        confirmLabel="네, 탈퇴할게요"
        destructive
        onConfirm={onWithdraw}
        onCancel={() => setShowAlert(false)}
      />
    </View>
  );
}

/* ---------- 삭제 데이터 행 ---------- */

function DataRow({ icon, label }: { icon: 'paw' | 'dog'; label: string }) {
  return (
    <View style={styles.dataRow}>
      <Icon name={icon} size={18} color={colors.green500} />
      <Text style={styles.dataLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },

  // 히어로
  hero: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: '#FFF1EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text900, textAlign: 'center', lineHeight: 31 },
  heroDesc: { fontSize: 14, color: colors.text400, textAlign: 'center', lineHeight: 22 },
  heroDanger: { color: DANGER, fontWeight: '700' },

  // 삭제 데이터
  dataCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md + 2,
  },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dataLabel: { fontSize: 14, fontWeight: '600', color: colors.text900 },

  // CSV 안내
  exportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.green100,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  exportText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.green700, lineHeight: 19 },
  exportCta: { fontSize: 13, fontWeight: '800', color: colors.green700, textDecorationLine: 'underline' },

  // 동의 체크
  agreeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2, paddingHorizontal: spacing.xs },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOff: { borderColor: colors.border, backgroundColor: colors.surface },
  checkboxOn: { borderColor: DANGER, backgroundColor: '#FFF1EC' },
  agreeText: { flex: 1, fontSize: 13, color: colors.text600, lineHeight: 20 },

  // 하단 액션
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.bg,
  },
  withdrawBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  withdrawText: { fontSize: 14, fontWeight: '600', color: colors.text400 },
  withdrawTextDisabled: { color: colors.textDisabled },
});
