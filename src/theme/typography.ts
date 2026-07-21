import { colors } from './colors';

/**
 * 타이포그래피 — Design System v1
 *
 * · Pretendard: UI 전체 (본문·버튼·설정). RN에서는 시스템 폰트 + weight 로 대체하되,
 *   Pretendard 를 번들하면 fontFamily.ui 만 교체하면 된다.
 * · Jua: 완료 카드·스탯 숫자·스플래시 등 "감정 피크 순간에만".
 */
export const fontFamily = {
  /** UI 기본 패밀리(Regular). 실제 weight별 패밀리는 Text가 pretendardByWeight로 치환 */
  ui: 'Pretendard-Regular',
  /** 브랜드 모먼트 전용 (Jua) — @expo-google-fonts/jua 로 로드 */
  brand: 'Jua_400Regular',
} as const;

/**
 * fontWeight → Pretendard 패밀리 매핑. RN은 커스텀 폰트 weight를 자동 합성하지 않으므로
 * weight마다 번들된 패밀리를 직접 선택한다. (Medium 500은 번들 생략 → SemiBold로 매핑)
 */
export const pretendardByWeight: Record<string, string> = {
  normal: 'Pretendard-Regular',
  '400': 'Pretendard-Regular',
  '500': 'Pretendard-SemiBold',
  '600': 'Pretendard-SemiBold',
  '700': 'Pretendard-Bold',
  bold: 'Pretendard-Bold',
  '800': 'Pretendard-ExtraBold',
};

type Variant = {
  fontSize: number;
  fontWeight?:
    | 'normal'
    | 'bold'
    | '400'
    | '500'
    | '600'
    | '700'
    | '800';
  lineHeight?: number;
  color: string;
  fontFamily?: string;
};

export const typography = {
  // Pretendard (UI)
  h1: { fontSize: 28, fontWeight: '800', color: colors.text900 }, // 콩이랑 오늘, 산책하기 좋아요
  h2: { fontSize: 22, fontWeight: '700', color: colors.text900 }, // 이번 주 산책 기록
  title: { fontSize: 17, fontWeight: '600', color: colors.text900 }, // 저녁 산책 · 1.2km
  body: { fontSize: 15, fontWeight: '400', lineHeight: 15 * 1.5, color: colors.text600 },
  bodyStrong: { fontSize: 15, fontWeight: '700', color: colors.text900 },
  caption: { fontSize: 13, fontWeight: '400', color: colors.text400 }, // 날짜 등
  label: { fontSize: 12, fontWeight: '700', color: colors.text400 }, // 섹션 라벨 (letter-spacing 2)

  // Jua (브랜드 모먼트)
  brand: { fontSize: 32, fontFamily: fontFamily.brand, color: colors.green700 }, // 오늘도 뽀독 완료 🐾
  brandTitle: { fontSize: 20, fontFamily: fontFamily.brand, color: colors.green700 },
  stat: { fontSize: 44, fontFamily: fontFamily.brand, color: colors.green700 }, // 2.4 km
} as const satisfies Record<string, Variant>;

export type TypographyVariant = keyof typeof typography;
