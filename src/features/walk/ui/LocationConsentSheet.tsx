import { StyleSheet, View } from 'react-native';
import { BottomSheet, Button, Icon, Text } from '@/components';
import { colors, radius, spacing } from '@/theme';

export type LocationConsentSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** "동의하고 산책 시작" — OS 위치 권한 요청 후 산책 시작 */
  onAgree: () => void;
};

/**
 * 위치 동의 안내 시트 — 첫 산책 시작 시 OS 권한 팝업 전 맥락 안내.
 * 위치기반서비스 별도 동의(법 요건) 고지 포함(PLAN 출시 전 체크리스트).
 */
export function LocationConsentSheet({ visible, onClose, onAgree }: LocationConsentSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.iconCircle}>
        <Icon name="location-pin" size={30} color={colors.green700} />
      </View>
      <Text style={styles.title}>산책 경로를 기록하려면{'\n'}위치 권한이 필요해요</Text>
      <Text style={styles.desc}>
        GPS로 걸은 길을 발도장으로 그려드려요.{'\n'}위치 정보는 산책 기록에만 쓰여요.
      </Text>
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>위치기반서비스 이용약관 동의 · 산책 기록의 필수 권한이에요</Text>
      </View>
      <Button label="동의하고 산책 시작" onPress={onAgree} />
      <Text style={styles.footer}>위치 권한 없이는 산책을 기록할 수 없어요</Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  title: { fontSize: 19, fontWeight: '800', color: colors.text900, textAlign: 'center', lineHeight: 27 },
  desc: { fontSize: 14, color: colors.text400, textAlign: 'center', lineHeight: 14 * 1.6 },
  infoBox: { borderRadius: radius.md, backgroundColor: colors.bg, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  infoText: { fontSize: 12, color: colors.text400, textAlign: 'center', lineHeight: 12 * 1.6 },
  footer: { fontSize: 12, color: colors.textDisabled, textAlign: 'center', lineHeight: 12 * 1.5 },
});
