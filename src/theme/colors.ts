/**
 * 뽀독 컬러 팔레트 — Design System v1
 * "토스처럼 깔끔한데 잔디밭 냄새 나는" 화이트 + 그린.
 * 코랄은 뱃지 획득·첫 산책·구독 CTA 등 특별한 순간에만.
 */
export const colors = {
  // Brand green
  green500: '#3DA35D', // 메인
  green700: '#1F6B3E', // 딥
  green100: '#E8F5EC', // 라이트
  green050: '#F0F5F1', // 비활성 배경 등 아주 옅은 그린

  // Accent — 특별한 순간에만
  coral: '#FF8A65', // 칭찬 / 특별

  // Surface
  bg: '#F7FAF8', // 오프화이트 (앱 배경)
  surface: '#FFFFFF', // 카드 표면
  border: '#E3EDE6',

  // Text
  text900: '#1F3326', // 본문 강조
  text600: '#5B7263', // 보조
  text400: '#8FA89A', // 뮤트 / 캡션
  textDisabled: '#B5C6BB',

  // On-color 텍스트
  onGreen: '#FFFFFF',
  onGreenMuted: '#9FCCAD', // 딥그린 배경 위 보조 텍스트

  // 소셜 로그인 브랜드 컬러
  kakao: '#FEE500',
  kakaoText: '#191919',
  apple: '#111111',

  // 상태
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorToken = keyof typeof colors;
