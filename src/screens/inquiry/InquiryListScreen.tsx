import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, Text, TitleHeader, useToast } from '@/components';
import { InquiryComposeSheet, InquiryStatusBadge, inquiryService, type Inquiry } from '@/features/inquiry';
import { colors, radius, spacing } from '@/theme';

/**
 * S8 문의 목록 — 나의 뽀독 → 문의하기. 내 문의 리스트(상태 뱃지) + 새 문의 쓰기.
 * 문의는 서버 필요 화면이라 지금은 목데이터 프리뷰. "새 문의 쓰기"는 백엔드 연동 후.
 */
export function InquiryListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [showCompose, setShowCompose] = useState(false);

  const refresh = useCallback(() => {
    void inquiryService.list().then(setItems);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void inquiryService.list().then((list) => {
        if (active) setItems(list);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <View style={styles.root}>
      <TitleHeader
        title="문의하기"
        onBack={() => router.back()}
        showBell
        bellBadge
        onBellPress={() => toast.show('알림은 곧 준비돼요', { emoji: '🐾' })}
      />

      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Icon name="chat" size={52} color="#9DB3A5" />
          </View>
          <View style={styles.emptyTexts}>
            <Text style={styles.emptyTitle}>아직 문의 내역이 없어요</Text>
            <Text style={styles.emptyDesc}>
              궁금한 점이나 불편한 점이 있으면{'\n'}언제든 편하게 물어보세요
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: spacing.xl }]}
        >
          {items.map((it) => (
            <Pressable
              key={it.id}
              onPress={() => router.push(`/inquiry/${it.id}`)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {it.title}
                </Text>
                <InquiryStatusBadge status={it.status} />
              </View>
              <Text style={styles.cardDate}>{formatDate(it.createdAt)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button
          label="새 문의 쓰기"
          leading={<Icon name="pencil" size={16} color={colors.white} />}
          fullWidth
          onPress={() => setShowCompose(true)}
        />
      </View>

      <InquiryComposeSheet
        visible={showCompose}
        onClose={() => setShowCompose(false)}
        onSubmitted={() => {
          setShowCompose(false);
          refresh();
          toast.show('문의가 등록됐어요', { emoji: '🐾' });
        }}
      />
    </View>
  );
}

/** "2026.07.12" */
function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}.${mm}.${dd}`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.md },

  // 빈 상태 (S18)
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: radius.pill,
    backgroundColor: '#EDF3EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTexts: { alignItems: 'center', gap: spacing.sm },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: colors.text900 },
  emptyDesc: { fontSize: 14, color: colors.text400, textAlign: 'center', lineHeight: 22 },

  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg + 2,
    gap: spacing.sm,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text900 },
  cardDate: { fontSize: 12, color: colors.text400 },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
  },
  pressed: { opacity: 0.92 },
});
