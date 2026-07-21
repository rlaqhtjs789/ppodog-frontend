export { colors } from './colors';
export type { ColorToken } from './colors';
export { typography, fontFamily, pretendardByWeight } from './typography';
export type { TypographyVariant } from './typography';
export { spacing, radius, hitSize, shadow } from './layout';
export { useAppFonts } from './useAppFonts';

import { colors } from './colors';
import { typography, fontFamily } from './typography';
import { spacing, radius, hitSize, shadow } from './layout';

/** 전체 테마 객체 — 하나로 import 하고 싶을 때 */
export const theme = {
  colors,
  typography,
  fontFamily,
  spacing,
  radius,
  hitSize,
  shadow,
} as const;

export type Theme = typeof theme;
