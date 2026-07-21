import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet, Button, DogFace, Icon, Text } from '@/components';
import type { Dog } from '@/features/dog';
import { colors, radius, spacing } from '@/theme';

export type DogSelectSheetProps = {
  visible: boolean;
  dogs: Dog[];
  onClose: () => void;
  /** 선택한 강아지들로 산책 시작 (최소 1마리) */
  onConfirm: (dogIds: string[]) => void;
};

/**
 * 강아지 선택 시트 — 2마리 이상일 때 산책 시작 전 다중 선택(체크박스).
 * 기본 전체 선택, 최소 1마리(전부 해제하면 시작 비활성).
 */
export function DogSelectSheet({ visible, dogs, onClose, onConfirm }: DogSelectSheetProps) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(dogs.map((d) => d.id)));

  // 열릴 때마다 전체 선택으로 초기화
  useEffect(() => {
    if (visible) setSelected(new Set(dogs.map((d) => d.id)));
  }, [visible, dogs]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const count = selected.size;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>누구랑 산책 나가요?</Text>
      <View style={styles.list}>
        {dogs.map((dog) => {
          const on = selected.has(dog.id);
          return (
            <Pressable
              key={dog.id}
              onPress={() => toggle(dog.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              style={[styles.row, on ? styles.rowOn : styles.rowOff]}
            >
              <View style={styles.avatar}>
                <DogFace size={26} />
              </View>
              <Text style={styles.name} color={on ? colors.green700 : colors.text600}>
                {dog.name}
              </Text>
              <View style={[styles.checkbox, on && styles.checkboxOn]}>
                {on ? <Icon name="check" size={14} color={colors.white} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Button
        label={count > 0 ? `${count}마리와 산책 시작` : '강아지를 선택해주세요'}
        onPress={() => onConfirm([...selected])}
        disabled={count === 0}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 19, fontWeight: '800', color: colors.text900, textAlign: 'center' },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  rowOn: { backgroundColor: colors.green100, borderColor: colors.green500 },
  rowOff: { backgroundColor: colors.surface, borderColor: colors.border },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.green050,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  name: { flex: 1, fontSize: 15, fontWeight: '800' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.green500, borderColor: colors.green500 },
});
