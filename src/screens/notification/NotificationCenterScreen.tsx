import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, TitleHeader } from '@/components';
import {
  groupKey,
  notificationService,
  relativeLabel,
  TYPE_VISUAL,
  type AppNotification,
} from '@/features/notification';
import { colors, radius, spacing } from '@/theme';

const GROUP_ORDER = ['오늘', '이번 주', '이전'] as const;

/**
 * S13 알림 센터 — 헤더 벨 탭 목적지. 날짜별(오늘/이번 주/이전) 알림 리스트.
 * 안 읽은 항목은 옅은 그린 배경 + 코랄 점. 탭 → 읽음 처리 후 상세(S17).
 * 알림은 서버 필요 화면이라 지금은 목데이터(세션 메모리) 프리뷰.
 */
export function NotificationCenterScreen() {
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);

  const load = useCallback(() => notificationService.list().then(setItems), []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void notificationService.list().then((list) => {
        if (active) setItems(list);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const hasUnread = items.some((n) => !n.read);

  const onMarkAll = async () => {
    await notificationService.markAllRead();
    await load();
  };

  const onOpen = async (n: AppNotification) => {
    if (!n.read) await notificationService.markRead(n.id);
    router.push(`/notifications/${n.id}`);
  };

  // 날짜 그룹으로 분할(정렬은 서비스가 최신순 보장)
  const groups = GROUP_ORDER.map((key) => ({
    key,
    rows: items.filter((n) => groupKey(n.createdAt) === key),
  })).filter((g) => g.rows.length > 0);

  return (
    <View style={styles.root}>
      <TitleHeader
        title="알림"
        onBack={() => router.back()}
        right={
          hasUnread ? (
            <Pressable onPress={onMarkAll} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.markAll}>모두 읽음</Text>
            </Pressable>
          ) : null
        }
      />

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {groups.map((g) => (
            <View key={g.key}>
              <Text style={styles.groupHeading}>{g.key}</Text>
              {g.rows.map((n) => (
                <Row key={n.id} item={n} onPress={() => onOpen(n)} />
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/* ---------- 알림 행 ---------- */

function Row({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const v = TYPE_VISUAL[item.type];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !item.read && styles.rowUnread, pressed && styles.pressed]}
    >
      {!item.read ? <View style={styles.dot} /> : null}
      <View style={[styles.rowIcon, { backgroundColor: v.bg }]}>
        <Icon name={v.icon} size={18} color={v.color} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{item.title}</Text>
        <Text style={styles.rowText} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={styles.rowTime}>{relativeLabel(item.createdAt)}</Text>
      </View>
    </Pressable>
  );
}

/* ---------- 빈 상태 (S19) ---------- */

function EmptyState() {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name="bell" size={52} color="#9DB3A5" />
      </View>
      <View style={styles.emptyTexts}>
        <Text style={styles.emptyTitle}>새로운 알림이 없어요</Text>
        <Text style={styles.emptyDesc}>
          날씨 좋은 날, 답변 도착 소식을{'\n'}여기서 알려드릴게요
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  markAll: { fontSize: 12, fontWeight: '700', color: colors.text400 },
  pressed: { opacity: 0.96 },

  groupHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text400,
    letterSpacing: 1,
    paddingHorizontal: 18,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },

  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: 18,
    borderTopWidth: 1,
    borderTopColor: colors.green050,
  },
  rowUnread: { backgroundColor: '#F0F8F2' },
  dot: {
    position: 'absolute',
    top: 18,
    left: 6,
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, gap: 3 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.text900 },
  rowText: { fontSize: 13, color: colors.text600, lineHeight: 19 },
  rowTime: { fontSize: 11, color: colors.textDisabled },

  // 빈 상태 (S19)
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl, paddingHorizontal: 40 },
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
});
