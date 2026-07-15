import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { Text } from './Text';

export type PawWeekProps = {
  /** 요일별 산책 여부 7개 (월~일). 기본 7칸 */
  days: boolean[];
  /** 오늘 인덱스 (0~6) — 점선 테두리로 강조 */
  todayIndex?: number;
};

/** 주간 발도장 — 산책한 날은 🐾, 안 한 날은 빈 원, 오늘은 점선. 홈 화면 하단. */
export function PawWeek({ days, todayIndex }: PawWeekProps) {
  return (
    <View style={styles.row}>
      {days.map((walked, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            walked ? styles.walked : styles.empty,
            i === todayIndex && !walked ? styles.today : null,
          ]}
        >
          {walked ? <Text style={styles.paw}>🐾</Text> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  dot: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walked: { backgroundColor: colors.green500 },
  empty: { backgroundColor: colors.green100 },
  today: { borderWidth: 2, borderColor: '#9FCCAD', borderStyle: 'dashed' },
  paw: { fontSize: 17 },
});
