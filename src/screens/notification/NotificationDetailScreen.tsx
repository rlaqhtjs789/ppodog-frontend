import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text, TitleHeader } from '@/components';
import {
  fullDateTime,
  notificationService,
  TYPE_LABEL,
  TYPE_VISUAL,
  type AppNotification,
} from '@/features/notification';
import { colors, radius, spacing } from '@/theme';

/**
 * S17 알림 상세 — 알림 센터(S13)에서 항목 탭. 카드(카테고리·제목·본문) + 종류별 CTA.
 * 날씨 알림은 지표(기온·미세먼지·습도) + "지금 산책 시작", 문의 답변은 "답변 보러 가기".
 * 목데이터 프리뷰(서버 필요 화면).
 */
export function NotificationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<AppNotification | null | undefined>(undefined); // undefined=로딩, null=없음

  useEffect(() => {
    let active = true;
    void notificationService.get(id).then((v) => {
      if (active) setItem(v ?? null);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (item == null) {
    return (
      <View style={styles.root}>
        <TitleHeader title="알림 상세" onBack={() => router.back()} />
        {item === null ? (
          <View style={styles.notFound}>
            <Icon name="bell" size={40} color={colors.textDisabled} />
            <Text style={styles.notFoundText}>알림을 찾을 수 없어요</Text>
          </View>
        ) : null}
      </View>
    );
  }

  const v = TYPE_VISUAL[item.type];

  return (
    <View style={styles.root}>
      <TitleHeader title="알림 상세" onBack={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.head}>
            <View style={[styles.headIcon, { backgroundColor: v.bg }]}>
              <Icon name={v.icon} size={20} color={v.color} />
            </View>
            <View>
              <Text style={[styles.category, { color: v.color }]}>{TYPE_LABEL[item.type]}</Text>
              <Text style={styles.timestamp}>{fullDateTime(item.createdAt)}</Text>
            </View>
          </View>

          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.body}>{item.detail ?? item.body}</Text>

          {item.weather ? (
            <View style={styles.metricCard}>
              <Metric value={`${item.weather.tempC}°C`} label="기온" />
              <Metric value={item.weather.dust} label="미세먼지" />
              <Metric value={`${item.weather.humidity}%`} label="습도" />
            </View>
          ) : null}
        </View>

        {item.type === 'weather' ? (
          <Button
            label="지금 산책 시작"
            fullWidth
            leading={<Icon name="paw" size={18} color={colors.white} />}
            onPress={() => router.replace('/walk/active')}
          />
        ) : item.type === 'inquiry' ? (
          <Button label="답변 보러 가기" fullWidth onPress={() => router.replace('/inquiry')} />
        ) : null}

        <Pressable
          onPress={() => router.push('/notifications/settings')}
          accessibilityRole="button"
          style={styles.mute}
        >
          <Text style={styles.muteText}>이런 알림 그만 받기</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

/* ---------- 날씨 지표 ---------- */

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.lg },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  notFoundText: { fontSize: 15, color: colors.text400 },

  card: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    gap: spacing.md,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  category: { fontSize: 12, fontWeight: '700' },
  timestamp: { fontSize: 11, color: colors.textDisabled, marginTop: 2 },
  title: { fontSize: 19, fontWeight: '800', color: colors.text900, lineHeight: 27 },
  body: { fontSize: 14, color: colors.text600, lineHeight: 24 },

  metricCard: {
    borderRadius: radius.md,
    backgroundColor: '#EDF3EE',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.xs,
  },
  metric: { alignItems: 'center', gap: 2 },
  metricValue: { fontSize: 16, fontWeight: '800', color: colors.green700 },
  metricLabel: { fontSize: 11, color: colors.text400 },

  mute: { alignItems: 'center', paddingVertical: spacing.sm },
  muteText: { fontSize: 13, fontWeight: '600', color: colors.text400 },
});
