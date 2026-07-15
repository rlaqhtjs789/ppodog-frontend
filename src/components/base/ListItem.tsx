import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export type ListItemProps = {
  title: string;
  subtitle?: string;
  /** 좌측 아바타 안 이모지/문자 (예: 🐾) */
  leadingEmoji?: string;
  /** 좌측 커스텀 노드 (leadingEmoji 대신) */
  leading?: React.ReactNode;
  /** 우측 값 텍스트 */
  value?: string;
  /** 우측 chevron 표시 (탭 가능 항목) */
  chevron?: boolean;
  onPress?: () => void;
};

/** 리스트/설정 행 — 아바타 + 제목/부제 + (값) + chevron. 디자인 시스템 "리스트" 카드. */
export function ListItem({
  title,
  subtitle,
  leadingEmoji,
  leading,
  value,
  chevron,
  onPress,
}: ListItemProps) {
  const Container = onPress ? Pressable : View;
  return (
    <Container
      onPress={onPress}
      style={({ pressed }: { pressed?: boolean } = {}) => [styles.row, pressed && styles.pressed]}
    >
      {(leading || leadingEmoji) && (
        <View style={styles.avatar}>{leading ?? <Text style={styles.emoji}>{leadingEmoji}</Text>}</View>
      )}
      <View style={styles.body}>
        <Text variant="title" style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="body" color={colors.text600}>
          {value}
        </Text>
      ) : null}
      {chevron ? <Icon name="chevron-right" size={18} color={colors.textDisabled} /> : null}
    </Container>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: 18,
    paddingVertical: spacing.lg,
  },
  pressed: { opacity: 0.94 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 20 },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text900 },
  subtitle: { color: colors.text400 },
});
