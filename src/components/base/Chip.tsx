import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  /** 아바타 이모지 (강아지 선택 칩 등) */
  emoji?: string;
  selected?: boolean;
  onPress?: () => void;
};

/** 선택 칩 — "누구랑 산책 나가요?" 강아지 선택, 필터 등. 라운드 999. */
export function Chip({ label, emoji, selected = false, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected ? styles.selected : styles.idle, pressed && { opacity: 0.85 }]}
    >
      {emoji ? (
        <View style={[styles.avatar, selected && styles.avatarSelected]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>
      ) : null}
      <Text
        variant="body"
        style={styles.label}
        color={selected ? colors.green700 : colors.text600}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  selected: { backgroundColor: colors.green100, borderColor: colors.green500 },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSelected: { backgroundColor: colors.surface },
  emoji: { fontSize: 15 },
  label: { fontWeight: '700' },
});
