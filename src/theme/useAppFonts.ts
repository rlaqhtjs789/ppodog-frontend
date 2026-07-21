import { Jua_400Regular } from '@expo-google-fonts/jua';
import { useFonts } from 'expo-font';

/**
 * 앱 폰트 로드.
 * · Pretendard(UI 전체) — 디자인 시스템 폰트. iOS/Android 동일 렌더를 위해 번들(weight별 파일).
 *   RN은 커스텀 폰트의 fontWeight 를 자동 매핑하지 않으므로 weight마다 별도 패밀리로 로드하고
 *   Text 컴포넌트에서 weight→패밀리로 치환한다(theme/typography.ts `pretendardByWeight`).
 * · Jua — 완료 카드·스탯 숫자·스플래시 등 "감정 피크 순간에만".
 *
 * @returns [loaded, error] — App 에서 스플래시 유지 여부 판단에 사용
 */
export function useAppFonts() {
  return useFonts({
    Jua_400Regular,
    'Pretendard-Regular': require('../../assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-SemiBold': require('../../assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('../../assets/fonts/Pretendard-Bold.otf'),
    'Pretendard-ExtraBold': require('../../assets/fonts/Pretendard-ExtraBold.otf'),
  });
}
