import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, TitleHeader, useToast } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import { colors, radius, spacing } from '@/theme';

/**
 * S11 계정 관리 (탈퇴 진입점) — 나의 뽀독 → 계정 관리.
 * 연결된 소셜 계정 + [데이터 내보내기 · 로그아웃 · 회원 탈퇴] 메뉴.
 * 계정/인증은 서버 필요 화면이라 지금은 UI + 목데이터. 로그아웃·내보내기는 백엔드 연동 후(→토스트).
 */
export function AccountScreen() {
  const router = useRouter();
  const toast = useToast();
  const [dog, setDog] = useState<Dog | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void dogService.list().then((d) => {
        if (active) setDog(d[0] ?? null);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const soon = (what: string) => toast.show(`${what}은 곧 준비돼요`, { emoji: '🐾' });
  const dogName = dog?.name ?? '우리 아이';

  return (
    <View style={styles.root}>
      <TitleHeader title="계정 관리" onBack={() => router.back()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl }]}
      >
        {/* 연결된 계정 (목데이터 — 인증 백엔드 붙으면 실제 계정으로) */}
        <View style={styles.accountCard}>
          <View style={styles.kakaoBadge}>
            <Text style={styles.kakaoK}>K</Text>
          </View>
          <View style={styles.accountBody}>
            <Text style={styles.accountName}>카카오 계정</Text>
            <Text style={styles.accountMeta}>ppo***@kakao.com · 2026.05 가입</Text>
          </View>
          <View style={styles.linkedBadge}>
            <Text style={styles.linkedText}>연결됨</Text>
          </View>
        </View>

        {/* 메뉴 */}
        <View style={styles.menu}>
          <MenuRow label="데이터 내보내기" value="산책 기록 CSV" onPress={() => soon('데이터 내보내기')} />
          <MenuRow label="로그아웃" onPress={() => soon('로그아웃')} />
          <MenuRow label="회원 탈퇴" danger onPress={() => router.push('/account/withdraw')} last />
        </View>

        <Text style={styles.footNote}>탈퇴하면 {dogName}의 모든 산책 기록이 삭제돼요</Text>
      </ScrollView>
    </View>
  );
}

/* ---------- 메뉴 행 ---------- */

function MenuRow({
  label,
  value,
  onPress,
  danger,
  last,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && styles.pressed]}
    >
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      {value ? <Text style={styles.menuValue}>{value}</Text> : null}
      <Icon name="chevron-right" size={18} color={colors.textDisabled} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.lg },
  pressed: { opacity: 0.96 },

  // 연결 계정 카드
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  kakaoBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.kakao,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kakaoK: { fontSize: 13, fontWeight: '800', color: colors.kakaoText },
  accountBody: { flex: 1, gap: 2 },
  accountName: { fontSize: 15, fontWeight: '700', color: colors.text900 },
  accountMeta: { fontSize: 13, color: colors.text400 },
  linkedBadge: {
    backgroundColor: colors.green100,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  linkedText: { fontSize: 11, fontWeight: '800', color: colors.green700 },

  // 메뉴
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
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: 18,
  },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.green050 },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text900 },
  menuLabelDanger: { color: '#E45B45' },
  menuValue: { fontSize: 13, color: colors.text400 },

  footNote: { fontSize: 12, color: colors.textDisabled, textAlign: 'center', lineHeight: 18 },
});
