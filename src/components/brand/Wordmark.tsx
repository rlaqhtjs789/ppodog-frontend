import { StyleSheet, Text, View } from 'react-native';
import { colors, fontFamily } from '../../theme';
import { PawLogo } from './PawLogo';

export type WordmarkProps = {
  /** 심볼 크기(pt). 기본 64 */
  size?: number;
  variant?: 'green' | 'white';
};

/**
 * 기본 록업 — 심볼 위, "뽀독 / PPODOG" 아래. 온보딩·스플래시용.
 */
export function Wordmark({ size = 64, variant = 'green' }: WordmarkProps) {
  const nameColor = variant === 'white' ? colors.white : colors.green700;
  const subColor = variant === 'white' ? colors.onGreenMuted : colors.green500;
  return (
    <View style={styles.root}>
      <PawLogo size={size} variant={variant} />
      <View style={styles.text}>
        <Text style={[styles.name, { color: nameColor, fontSize: size * 0.47 }]}>뽀독</Text>
        <Text style={[styles.sub, { color: subColor }]}>PPODOG</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 14 },
  text: { alignItems: 'center', gap: 2 },
  name: { fontFamily: fontFamily.brand },
  sub: { fontFamily: 'Pretendard-Bold', fontSize: 11, letterSpacing: 4 },
});
