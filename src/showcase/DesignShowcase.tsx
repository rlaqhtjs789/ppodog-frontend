import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheet,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  ListItem,
  MainHeader,
  PawWeek,
  Stepper,
  Text,
  useToast,
} from '../components';
import { Wordmark } from '../components/brand';
import { colors, spacing } from '../theme';

/**
 * 디자인 시스템 미리보기 화면. 실제 화면(S1~S7)을 붙이기 전,
 * base 컴포넌트가 제대로 그려지는지 확인하는 용도.
 */
export function DesignShowcase() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [pee, setPee] = useState(2);
  const [poo, setPoo] = useState(1);
  const [selectedDog, setSelectedDog] = useState('콩이');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <View style={styles.root}>
      <MainHeader title="뽀독" bellBadge onBellPress={() => toast.show('알림함은 준비 중이에요')} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxxl }]}>
        <Section title="브랜드">
          <Card tone="muted" style={styles.center}>
            <Wordmark size={56} />
          </Card>
        </Section>

        <Section title="버튼">
          <Button label="산책 시작" leading="🐾" onPress={() => toast.show('오늘 산책이 저장됐어요', { emoji: '🐾' })} />
          <Button label="기록 보기" variant="secondary" />
          <Button label="뽀독 플러스 시작하기" variant="accent" onPress={() => toast.show('구독 화면으로!', { tone: 'accent' })} />
          <Button label="비활성" disabled />
          <Button label="텍스트 버튼" variant="ghost" fullWidth={false} />
        </Section>

        <Section title="타이포그래피">
          <Text variant="h1">콩이랑 오늘, 산책하기 좋아요</Text>
          <Text variant="body">오늘은 미세먼지가 좋아서 산책하기 딱 좋은 날이에요.</Text>
          <Text variant="stat">
            2.4<Text style={styles.unit}> km</Text>
          </Text>
          <Text variant="brand">오늘도 뽀독 완료 🐾</Text>
        </Section>

        <Section title="이번 주 발도장">
          <Card>
            <Text variant="bodyStrong" style={styles.cardLabel}>
              이번 주
            </Text>
            <PawWeek days={[true, true, true, false, false, false, false]} todayIndex={3} />
          </Card>
        </Section>

        <Section title="누구랑 산책 나가요?">
          <View style={styles.chips}>
            {['콩이', '두부', '전체'].map((name) => (
              <Chip
                key={name}
                label={name}
                emoji="🐾"
                selected={selectedDog === name}
                onPress={() => setSelectedDog(name)}
              />
            ))}
          </View>
        </Section>

        <Section title="완료 카드">
          <Card tone="deep" elevated={false}>
            <Text variant="brandTitle" color={colors.white}>
              오늘도 뽀독 완료 🐾
            </Text>
            <View style={styles.statRow}>
              <DeepStat value="1.2" unit="km" />
              <DeepStat value="24" unit="분" />
            </View>
          </Card>
          <View style={styles.stepperRow}>
            <Stepper label="💧 소변" value={pee} onChange={setPee} />
            <Stepper label="💩 대변" value={poo} onChange={setPoo} />
          </View>
        </Section>

        <Section title="리스트 · 설정">
          <ListItem
            title="저녁 산책"
            subtitle="1.2km · 24분 · 콩이"
            leadingEmoji="🐾"
            chevron
            onPress={() => toast.show('산책 상세로 이동')}
          />
          <ListItemRowless />
        </Section>

        <Section title="오버레이">
          <Button label="바텀시트 열기" variant="secondary" onPress={() => setSheetOpen(true)} />
          <Button label="기록 폐기 (알럿)" variant="ghost" fullWidth={false} onPress={() => setConfirmOpen(true)} />
        </Section>
      </ScrollView>

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="이 기록을 남기려면 로그인">
        <Button label="카카오로 계속하기" variant="secondary" onPress={() => setSheetOpen(false)} />
        <Button label="Apple로 계속하기" variant="ghost" onPress={() => setSheetOpen(false)} />
        <Text variant="caption" center>
          계속하면 이용약관 및 개인정보처리방침에 동의하게 돼요
        </Text>
      </BottomSheet>

      <ConfirmDialog
        visible={confirmOpen}
        title={'콩이의 첫 산책 기록이\n사라져요 🐾'}
        message="한 번 나가면 되돌릴 수 없어요."
        confirmLabel="그냥 나가기"
        cancelLabel="기록 남기기"
        destructive
        onConfirm={() => {
          setConfirmOpen(false);
          toast.show('기록을 폐기했어요');
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="label" style={styles.sectionLabel}>
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

function DeepStat({ value, unit }: { value: string; unit: string }) {
  return (
    <Text variant="brandTitle" color={colors.white} style={styles.deepStat}>
      {value}
      <Text style={styles.deepUnit}> {unit}</Text>
    </Text>
  );
}

function ListItemRowless() {
  return (
    <View style={styles.settingsGroup}>
      <ListItem title="알림 설정" chevron />
      <ListItem title="구독 관리" value="무료" chevron />
      <ListItem title="문의하기" chevron />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.xxl },
  section: { gap: spacing.md },
  sectionLabel: { letterSpacing: 2 },
  center: { alignItems: 'center' },
  cardLabel: { marginBottom: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  unit: { fontSize: 22, color: colors.text600 },
  statRow: { flexDirection: 'row', gap: spacing.xxl, marginTop: spacing.sm },
  deepStat: { fontSize: 26 },
  deepUnit: { fontSize: 14, color: colors.onGreenMuted },
  stepperRow: { flexDirection: 'row', gap: spacing.sm },
  settingsGroup: { gap: spacing.sm },
});
