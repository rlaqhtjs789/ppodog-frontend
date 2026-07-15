import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { Text } from './Text';

export type StepperProps = {
  /** 좌측 라벨 (예: "💧 소변") */
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
};

/** 컨디션 스텝퍼 — 완료 카드의 소변/대변 카운터. [− n +] */
export function Stepper({ label, value, onChange, min = 0, max = 99 }: StepperProps) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.controls}>
        <RoundBtn glyph="−" onPress={dec} disabled={value <= min} />
        <Text style={styles.value}>{value}</Text>
        <RoundBtn glyph="+" onPress={inc} disabled={value >= max} />
      </View>
    </View>
  );
}

function RoundBtn({ glyph, onPress, disabled }: { glyph: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [styles.btn, disabled && styles.btnDisabled, pressed && !disabled && { opacity: 0.6 }]}
    >
      <Text style={[styles.glyph, disabled && { color: colors.textDisabled }]}>{glyph}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  label: { fontSize: 15 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  btn: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: { backgroundColor: colors.green050 },
  glyph: { fontSize: 16, fontWeight: '800', color: colors.green700, lineHeight: 20 },
  value: { fontSize: 16, fontWeight: '800', color: colors.text900, minWidth: 18, textAlign: 'center' },
});
