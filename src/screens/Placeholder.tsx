import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Text } from '@/components';
import { colors, spacing } from '@/theme';

export type PlaceholderProps = {
  screen: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * 아직 구현 전 화면용 임시 스캐폴드. 라우팅/네비게이션 흐름을 먼저 확인하고,
 * 각 화면은 이후 세로 슬라이스로 하나씩 채운다.
 */
export function Placeholder({ screen, title, subtitle, actionLabel, onAction }: PlaceholderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.center}>
        <Text variant="label" style={styles.badge}>{screen}</Text>
        <Text variant="h1" style={styles.title}>{title}</Text>
        {subtitle ? <Text variant="body" style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.xl, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  badge: { color: colors.green500, letterSpacing: 2 },
  title: { textAlign: 'center' },
  subtitle: { textAlign: 'center', color: colors.text400 },
  action: { gap: spacing.md },
});
