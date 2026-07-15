import { Pressable, StyleSheet, View } from 'react-native';
import { colors, hitSize, radius } from '../../theme';
import { Icon, IconName } from './Icon';

export type IconButtonProps = {
  name: IconName;
  onPress?: () => void;
  size?: number;
  color?: string;
  /** 원형 배경 (알림 버튼처럼) */
  filled?: boolean;
  /** 우상단 코랄 점(안 읽은 알림) */
  badge?: boolean;
  accessibilityLabel?: string;
};

/** 44pt 터치 타깃을 보장하는 아이콘 버튼 (헤더 액션·알림 등) */
export function IconButton({
  name,
  onPress,
  size = 22,
  color = colors.text900,
  filled = false,
  badge = false,
  accessibilityLabel,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? name}
      hitSlop={8}
      style={({ pressed }) => [
        styles.hit,
        filled && styles.filled,
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon name={name} size={size} color={filled ? colors.green700 : color} />
      {badge && <View style={styles.badge} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    minWidth: hitSize.min,
    minHeight: hitSize.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    minWidth: 32,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
});
