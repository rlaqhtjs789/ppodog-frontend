import type { AppNotification } from './types';

/**
 * 알림 서비스 — 알림은 서버 필요 화면(PLAN)이라 지금은 UI 프리뷰용.
 * 세션 내 메모리 저장소(앱 재시작 시 시드로 초기화)라 읽음/모두읽음이 실제로 반영된다.
 * 백엔드(NestJS notifications + 푸시)가 붙으면 내부 구현만 HTTP 로 교체(화면 코드 불변).
 */
export interface NotificationService {
  list(): Promise<AppNotification[]>;
  get(id: string): Promise<AppNotification | undefined>;
  markRead(id: string): Promise<void>;
  markAllRead(): Promise<void>;
  unreadCount(): Promise<number>;
}

/** 오늘 기준 day 전, hh:mm 의 ISO 문자열 (오늘/이번 주 그룹이 항상 자연스럽게 나오도록 상대 계산) */
function daysAgoAt(days: number, hh: number, mm: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

function seed(): AppNotification[] {
  return [
    {
      id: '1',
      type: 'weather',
      title: '산책하기 좋은 날씨예요',
      body: '미세먼지 좋음 · 24°C — 오늘 산책 어때요?',
      detail:
        '지금 성수동은 24°C, 미세먼지 좋음이에요. 해 지기 전 5~7시가 오늘 산책 골든타임! 오늘 한 바퀴 어때요?',
      createdAt: daysAgoAt(0, 16, 0),
      read: false,
      weather: { region: '성수동', tempC: 24, dust: '좋음', humidity: 28 },
    },
    {
      id: '2',
      type: 'inquiry',
      title: '문의에 답변이 달렸어요',
      body: '"산책 기록이 중간에 끊겼어요" 답변을 확인해보세요',
      createdAt: daysAgoAt(0, 13, 22),
      read: false,
    },
    {
      id: '3',
      type: 'achievement',
      title: '7일 연속 산책 달성',
      body: '일주일 내내 뽀독뽀독! 대단해요',
      createdAt: daysAgoAt(3, 9, 0),
      read: true,
    },
    {
      id: '4',
      type: 'update',
      title: '뽀독이 업데이트됐어요',
      body: '산책 사진 여러 장 첨부 기능이 추가됐어요',
      createdAt: daysAgoAt(5, 11, 0),
      read: true,
    },
  ];
}

// 세션 내 가변 저장소(시드 복제). 최신 알림이 위로.
let store: AppNotification[] = seed();

export const notificationService: NotificationService = {
  async list() {
    return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) {
    return store.find((n) => n.id === id);
  },
  async markRead(id) {
    store = store.map((n) => (n.id === id ? { ...n, read: true } : n));
  },
  async markAllRead() {
    store = store.map((n) => ({ ...n, read: true }));
  },
  async unreadCount() {
    return store.filter((n) => !n.read).length;
  },
};
