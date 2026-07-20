import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow, spacing } from '../../theme';
import { PawLogo } from '../brand/PawLogo';
import { IconButton } from './IconButton';
import { NotificationBell } from './NotificationBell';
import { Text } from './Text';

type CommonProps = {
  /** 알림 버튼 표시 */
  showBell?: boolean;
  bellBadge?: boolean;
  onBellPress?: () => void;
};

export type MainHeaderProps = CommonProps & {
  /** 탭 루트 타이틀 (홈/기록/나의 뽀독) */
  title: string;
};

/**
 * 메인 헤더 (홈·기록·마이 루트) — 발도장 로고 + 타이틀 좌측, 우측 알림.
 * 오프화이트 배경 + 하단 실선, 상단 세이프에어리어 포함. 뒤로가기 없음.
 */
export function MainHeader({ title, showBell = true, bellBadge, onBellPress }: MainHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.main, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.brandRow}>
        <PawLogo size={24} />
        <Text style={styles.mainTitle}>{title}</Text>
      </View>
      {showBell ? <NotificationBell hasNew={bellBadge} onPress={onBellPress} ringColor={colors.bg} /> : null}
    </View>
  );
}

export type TitleHeaderProps = CommonProps & {
  title: string;
  onBack?: () => void;
  /** 우측 커스텀 슬롯 (기본 비움 — 균형용) */
  right?: ReactNode;
};

/**
 * 타이틀 헤더 (하위·상세 화면) — 뒤로가기 + 중앙 타이틀 + 우측 슬롯.
 * 흰 배경 + 하단 실선.
 */
export function TitleHeader({ title, onBack, right, showBell, bellBadge, onBellPress }: TitleHeaderProps) {
  const insets = useSafeAreaInsets();
  const rightNode = right ?? (showBell ? <NotificationBell hasNew={bellBadge} onPress={onBellPress} ringColor={colors.surface} /> : null);
  return (
    <View style={[styles.title, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.side}>
        {onBack ? <IconButton name="chevron-back" size={18} onPress={onBack} accessibilityLabel="뒤로" /> : null}
      </View>
      <Text style={styles.centerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.side}>{rightNode}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    ...(shadow.card as object),
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mainTitle: { fontSize: 22, fontWeight: '800', color: colors.text900 },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  side: { width: 44, alignItems: 'center', justifyContent: 'center' },
  centerTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text900 },
});
