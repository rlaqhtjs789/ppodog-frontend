import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadow, spacing } from '../../theme';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  /** 확인(실행) 버튼 라벨 (기본 "확인") */
  confirmLabel?: string;
  cancelLabel?: string;
  /**
   * 파괴적 결정(삭제·폐기·탈퇴) — 안전한 취소를 그린 주버튼으로 크게,
   * 실행(삭제)은 아래 레드 텍스트로 작게. 오터치로 지우는 걸 막는다.
   */
  destructive?: boolean;
  /** 상단 아이콘(코랄 원 안). 삭제=trash 등. */
  icon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 파괴적 실행 텍스트 색(디자인 알럿) */
const DANGER = '#E45B45';

/**
 * 알럿 다이얼로그 — 삭제·폐기·탈퇴 등 돌이킬 수 없는 결정에만. 중앙 카드.
 * destructive=true: 상단 아이콘 + "남겨둘래요"(그린 주버튼) + "삭제하기"(레드 텍스트) 안전 배치.
 * 기본: 확인(그린) + 취소(고스트).
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = '확인',
  cancelLabel = '취소',
  destructive = false,
  icon,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onCancel}>
        <Pressable style={styles.card} onPress={() => {}}>
          {icon ? (
            <View style={styles.iconCircle}>
              <Icon name={icon} size={26} color={colors.coral} />
            </View>
          ) : null}
          <Text style={styles.title} center>
            {title}
          </Text>
          {message ? (
            <Text variant="body" center color={colors.text600}>
              {message}
            </Text>
          ) : null}
          <View style={styles.actions}>
            {destructive ? (
              <>
                <Button label={cancelLabel} variant="primary" onPress={onCancel} />
                <Pressable
                  onPress={onConfirm}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.dangerBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.dangerText}>{confirmLabel}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Button label={confirmLabel} variant="primary" onPress={onConfirm} />
                <Button label={cancelLabel} variant="ghost" onPress={onCancel} />
              </>
            )}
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
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: '#FFF1EC',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text900 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  dangerBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  dangerText: { fontSize: 14, fontWeight: '600', color: DANGER },
  pressed: { opacity: 0.6 },
});
