import { View } from 'react-native';
import { colors, spacing } from '../../theme';

export function Divider({ inset = 0, spacingY = spacing.md }: { inset?: number; spacingY?: number }) {
  return (
    <View
      style={{
        height: 1,
        backgroundColor: colors.border,
        marginLeft: inset,
        marginVertical: spacingY,
      }}
    />
  );
}
