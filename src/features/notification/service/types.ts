/** 알림 종류 — 아이콘/색/상세 구성이 종류로 결정된다. */
export type NotificationType = 'weather' | 'inquiry' | 'achievement' | 'update';

/** 날씨 알림 상세용 지표(날씨 종류만 보유). */
export type WeatherMeta = {
  region: string;
  tempC: number;
  dust: string; // "좋음" 등
  humidity: number; // %
};

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  /** 목록용 한 줄 요약 */
  body: string;
  /** 상세용 본문(없으면 body 사용) */
  detail?: string;
  createdAt: string; // ISO
  read: boolean;
  weather?: WeatherMeta;
};
