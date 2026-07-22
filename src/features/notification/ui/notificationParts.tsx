import type { IconName } from '@/components';
import { colors } from '@/theme';
import type { NotificationType } from '../service/types';

/** 종류별 아이콘/색 — 목록·상세 공용 */
export const TYPE_VISUAL: Record<NotificationType, { icon: IconName; color: string; bg: string }> = {
  weather: { icon: 'sun', color: '#E8A13A', bg: '#FFF6E8' },
  inquiry: { icon: 'chat', color: colors.green500, bg: colors.green100 },
  achievement: { icon: 'paw', color: colors.green500, bg: colors.green100 },
  update: { icon: 'bell', color: colors.text400, bg: colors.green050 },
};

/** 상세 상단 카테고리 라벨 */
export const TYPE_LABEL: Record<NotificationType, string> = {
  weather: '날씨 알림',
  inquiry: '문의 답변',
  achievement: '산책 뱃지',
  update: '소식',
};

const DAY_MS = 86_400_000;
const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

const startOfDay = (d: Date) => new Date(d).setHours(0, 0, 0, 0);

/** "오늘" / "이번 주" / "이전" — 목록 섹션 그룹 키 */
export function groupKey(iso: string): '오늘' | '이번 주' | '이전' {
  const now = startOfDay(new Date());
  const day = startOfDay(new Date(iso));
  const diff = Math.round((now - day) / DAY_MS);
  if (diff <= 0) return '오늘';
  if (diff < 7) return '이번 주';
  return '이전';
}

/** 목록용 상대 시각: 오늘=시각 / 이번 주=요일 / 이전=날짜 */
export function relativeLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const key = groupKey(iso);
  if (key === '오늘') return timeLabel(d);
  if (key === '이번 주') return WEEKDAYS[d.getDay()];
  return dateLabel(d);
}

/** "오후 4:00" */
export function timeLabel(d: Date): string {
  const h24 = d.getHours();
  const ampm = h24 < 12 ? '오전' : '오후';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${ampm} ${h12}:${min}`;
}

/** "2026.07.16" */
export function dateLabel(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}.${mm}.${dd}`;
}

/** 상세용 "2026.07.16 오후 4:00" */
export function fullDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${dateLabel(d)} ${timeLabel(d)}`;
}
