import { Platform, ViewStyle } from 'react-native';
import { colors } from './colors';

/** 4pt 그리드 스페이싱 (4·8·12·16·20·24·32) */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** 라운드: 카드 18–20 · 버튼 14–18 · 시트 상단 24 · 칩 999 */
export const radius = {
  sm: 10,
  md: 14, // 작은 버튼 / 입력
  lg: 16, // 세컨더리 버튼
  xl: 18, // 프라이머리 버튼 / 리스트 카드
  xxl: 20, // 카드
  sheet: 24, // 바텀시트 상단
  pill: 999, // 칩 / 아바타
} as const;

/** 터치 타깃 최소 44pt */
export const hitSize = {
  min: 44,
} as const;

/**
 * 그림자 — 브랜드 그린 틴트. iOS/Android 분기 포함.
 */
export const shadow = {
  /** 카드 기본 그림자 */
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.green700,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: { elevation: 2 },
    default: {},
  }),
  /** 프라이머리 버튼(그린) 강조 그림자 */
  primary: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.green500,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 14,
    },
    android: { elevation: 6 },
    default: {},
  }),
  /** 위로 뜨는 바텀시트 그림자 */
  sheet: Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.text900,
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.08,
      shadowRadius: 24,
    },
    android: { elevation: 16 },
    default: {},
  }),
} as const;
