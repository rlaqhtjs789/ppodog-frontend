import { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing } from '../../theme';
import { Text } from './Text';

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** 스크림 투명도(0~1). 낮추면 뒤 화면이 비친다(로그인 시트에서 방금 걸은 경로 노출). 기본 0.4 */
  scrimOpacity?: number;
  /** 스크림 탭으로 닫기 허용. 기본 true */
  dismissOnBackdrop?: boolean;
};

/**
 * 바텀시트 — 상단 라운드 24 + 핸들 바. 뒤 화면이 비쳐야 손실 회피가 작동하므로
 * 풀스크린이 아니라 스크림 위에 뜬다.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  scrimOpacity = 0.4,
  dismissOnBackdrop = true,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.fill}>
        <Pressable
          style={[styles.scrim, { backgroundColor: `rgba(31,51,38,${scrimOpacity})` }]}
          onPress={dismissOnBackdrop ? onClose : undefined}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.handle} />
          {title ? (
            <Text style={styles.title} center>
              {title}
            </Text>
          ) : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.md,
    ...(shadow.sheet as object),
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.xs,
  },
  title: { fontSize: 17, fontWeight: '800', color: colors.text900 },
});
