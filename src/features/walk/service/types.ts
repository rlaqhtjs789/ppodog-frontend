/**
 * 산책 도메인 타입. GPS 경로는 좌표 배열로 저장 —
 * 나중에 서버에서 PostGIS로 옮길 수 있게 처음부터 좌표를 제대로 쌓는다(PLAN v1.2 선행조건).
 */
export interface GeoPoint {
  lat: number;
  lng: number;
  /** epoch ms */
  t: number;
}

/** 오늘 컨디션(S7) — 전부 선택 입력. 건강 기록으로 쌓임. */
export interface WalkCondition {
  /** 소변 횟수 */
  pee: number;
  /** 대변 횟수 */
  poo: number;
  /** 특이사항 메모 */
  note: string;
}

export interface Walk {
  id: string;
  /** 산책에 참여한 강아지들 (다견: Walk ↔ Dog N:M) */
  dogIds: string[];
  startedAt: string;
  endedAt?: string;
  distanceM: number;
  durationS: number;
  path: GeoPoint[];
  /** 완료 화면(S7)에서 기록하는 오늘 컨디션 (선택) */
  condition?: WalkCondition;
  createdAt: string;
}

export type CreateWalkInput = Omit<Walk, 'id' | 'createdAt'>;
