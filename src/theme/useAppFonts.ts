import { Jua_400Regular, useFonts } from '@expo-google-fonts/jua';

/**
 * 앱 폰트 로드. 현재는 브랜드 폰트 Jua 만 로드한다.
 * (UI 폰트는 시스템 폰트를 사용 — Pretendard 를 번들하려면 여기에 추가하고
 *  theme/typography.ts 의 fontFamily.ui 를 'Pretendard' 로 바꾼다.)
 *
 * @returns [loaded, error] — App 에서 스플래시 유지 여부 판단에 사용
 */
export function useAppFonts() {
  return useFonts({ Jua_400Regular });
}
