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

export interface Walk {
  id: string;
  /** 산책에 참여한 강아지들 (다견: Walk ↔ Dog N:M) */
  dogIds: string[];
  startedAt: string;
  endedAt?: string;
  distanceM: number;
  durationS: number;
  path: GeoPoint[];
  createdAt: string;
}

export type CreateWalkInput = Omit<Walk, 'id' | 'createdAt'>;
