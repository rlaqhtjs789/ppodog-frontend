import { StyleSheet, View } from 'react-native';
import { Text } from '@/components';
import { colors, radius } from '@/theme';
import type { InquiryStatus } from '../service/types';

/** 문의 상태 뱃지 — 답변완료=그린, 대기중=그레이. S8 목록·S9 상세 공용. */
export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  const answered = status === 'answered';
  return (
    <View style={[styles.badge, answered ? styles.answered : styles.pending]}>
      <Text style={[styles.text, answered ? styles.answeredText : styles.pendingText]}>
        {answered ? '답변 완료' : '대기 중'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 },
  answered: { backgroundColor: colors.green100 },
  pending: { backgroundColor: colors.green050 },
  text: { fontSize: 11, fontWeight: '800' },
  answeredText: { color: colors.green700 },
  pendingText: { color: colors.text400 },
});
