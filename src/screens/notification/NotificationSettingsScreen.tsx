import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, TitleHeader, type IconName } from '@/components';
import { colors, radius, spacing } from '@/theme';

type ToggleKey = 'weather' | 'remind' | 'inquiry' | 'news' | 'dnd';

const OPTIONS: { key: ToggleKey; icon: IconName; title: string; desc: string }[] = [
  { key: 'weather', icon: 'sun', title: '산책 날씨 알림', desc: '날씨 좋은 날 오후에 알려드려요' },
  { key: 'remind', icon: 'calendar', title: '산책 리마인드', desc: '이틀 이상 쉬면 살짝 찔러드려요' },
  { key: 'inquiry', icon: 'chat', title: '문의 답변', desc: '답변이 달리면 바로 알려드려요' },
  { key: 'news', icon: 'bell', title: '소식·이벤트', desc: '업데이트와 혜택 소식' },
];

/**
 * S14 알림 설정 — 나의 뽀독 → 알림 설정. 종류별 on/off + 방해 금지 시간.
 * 알림은 서버 필요 화면이라 지금은 로컬 상태(미영속) 프리뷰 — 백엔드/푸시 붙으면 서버 설정과 동기화.
 */
export function NotificationSettingsScreen() {
  const router = useRouter();
  const [on, setOn] = useState<Record<ToggleKey, boolean>>({
    weather: true,
    remind: true,
    inquiry: true,
    news: false,
    dnd: true,
  });
  const toggle = (k: ToggleKey) => setOn((s) => ({ ...s, [k]: !s[k] }));

  return (
    <View style={styles.root}>
      <TitleHeader title="알림 설정" onBack={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* 종류별 토글 */}
        <View style={styles.card}>
          {OPTIONS.map((o, i) => (
            <View key={o.key} style={[styles.row, i < OPTIONS.length - 1 && styles.rowDivider]}>
              <View style={styles.rowIcon}>
                <Icon name={o.icon} size={17} color={colors.green700} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{o.title}</Text>
                <Text style={styles.rowDesc}>{o.desc}</Text>
              </View>
              <Toggle value={on[o.key]} onPress={() => toggle(o.key)} label={o.title} />
            </View>
          ))}
        </View>

        {/* 방해 금지 시간 */}
        <View style={styles.dndCard}>
          <Text style={styles.dndTitle}>방해 금지 시간</Text>
          <View style={styles.dndRow}>
            <Text style={styles.dndTime}>밤 10시 ~ 아침 8시</Text>
            <Toggle value={on.dnd} onPress={() => toggle('dnd')} label="방해 금지 시간" />
          </View>
        </View>

        <Text style={styles.footNote}>기기 설정에서 뽀독 알림이 꺼져 있으면 도착하지 않아요</Text>
      </ScrollView>
    </View>
  );
}

/* ---------- 토글 스위치 ---------- */

function Toggle({ value, onPress, label }: { value: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={[styles.track, value ? styles.trackOn : styles.trackOff]}
    >
      <View style={styles.knob} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, paddingBottom: spacing.xxxl, gap: spacing.lg + 2 },

  card: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md + 2, paddingVertical: spacing.lg, paddingHorizontal: 18 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.green050 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text900 },
  rowDesc: { fontSize: 12, color: colors.text400, lineHeight: 17 },

  // 방해 금지 카드
  dndCard: { borderRadius: radius.lg, backgroundColor: '#EDF3EE', paddingVertical: spacing.md + 2, paddingHorizontal: 18, gap: spacing.xs },
  dndTitle: { fontSize: 13, fontWeight: '700', color: colors.green700 },
  dndRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dndTime: { fontSize: 14, color: colors.text600 },

  footNote: { fontSize: 12, color: colors.textDisabled, textAlign: 'center', lineHeight: 19 },

  // 토글
  track: { width: 48, height: 28, borderRadius: radius.pill, padding: 2, justifyContent: 'center' },
  trackOn: { backgroundColor: colors.green500, alignItems: 'flex-end' },
  trackOff: { backgroundColor: '#D8E5DC', alignItems: 'flex-start' },
  knob: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
});
