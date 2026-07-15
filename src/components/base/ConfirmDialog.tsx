import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../../theme';
import { Button } from './Button';
import { Text } from './Text';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  /** 확인 버튼 라벨 (기본 "확인") */
  confirmLabel?: string;
  cancelLabel?: string;
  /** 파괴적 결정(기록 폐기·삭제) — 확인 버튼을 코랄로 */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * 알럿 다이얼로그 — 기록 폐기·삭제 등 돌이킬 수 없는 결정에만.
 * 중앙 카드, 확인/취소 2버튼. destructive=true 면 확인이 코랄.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = '확인',
  cancelLabel = '취소',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onCancel}>
        <Pressable style={styles.card} onPress={() => {}}>
          <Text style={styles.title} center>
            {title}
          </Text>
          {message ? (
            <Text variant="body" center color={colors.text600}>
              {message}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <Button label={confirmLabel} variant={destructive ? 'accent' : 'primary'} onPress={onConfirm} />
            <Button label={cancelLabel} variant="ghost" onPress={onCancel} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(31,51,38,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.sheet,
    padding: spacing.xxl,
    gap: spacing.md,
    ...(shadow.sheet as object),
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text900 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
