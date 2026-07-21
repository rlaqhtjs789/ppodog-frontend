import { useRouter } from 'expo-router';
import { useState } from 'react';
import { dogService } from '@/features/dog';
import { walkService, type GeoPoint } from '@/features/walk';
import { Placeholder } from '../Placeholder';

/**
 * S6 산책 중 — 지도 위 발도장 경로 + 시간/거리 + 종료.
 * 아직 실제 GPS/지도(react-native-maps, 무료)는 미연동. 지금은 흐름 확인용 스텁.
 * TODO(S6): expo-location 실시간 추적 + 지도 + 경로 발도장. 아래 종료 핸들러의 데모 경로 생성을 실 트래킹으로 교체.
 */
export function WalkActiveScreen() {
  const router = useRouter();
  const [ending, setEnding] = useState(false);

  // 흐름 검증용: 종료 시 데모 산책 하나를 만들어 S7로. (S6에서 실 GPS 경로로 대체)
  const endWalk = async () => {
    if (ending) return;
    setEnding(true);
    try {
      const dogs = await dogService.list();
      const now = Date.now();
      const durationS = 24 * 60;
      const walk = await walkService.create({
        dogIds: dogs[0] ? [dogs[0].id] : [],
        startedAt: new Date(now - durationS * 1000).toISOString(),
        endedAt: new Date(now).toISOString(),
        distanceM: 1200,
        durationS,
        path: demoPath(),
      });
      router.replace(`/walk/${walk.id}`);
    } finally {
      setEnding(false);
    }
  };

  return (
    <Placeholder
      screen="S6"
      title="산책 중"
      subtitle="발도장 경로가 여기 찍혀요 (지도·GPS는 S6에서)"
      actionLabel={ending ? '종료 중…' : '종료 (데모 기록 생성)'}
      onAction={endWalk}
    />
  );
}

/** S7 경로 라인이 보이도록 하는 데모 좌표 (서울 도심 근처 짧은 루프). */
function demoPath(): GeoPoint[] {
  const base = { lat: 37.5665, lng: 126.978 };
  const t0 = Date.now() - 24 * 60 * 1000;
  const deltas = [
    [0, 0], [0.0006, 0.0004], [0.0011, 0.0012], [0.0009, 0.0022], [0.0002, 0.0028],
    [-0.0006, 0.0026], [-0.0011, 0.0018], [-0.0013, 0.0008], [-0.0008, 0.0001], [0, 0],
  ];
  return deltas.map(([dLat, dLng], i) => ({
    lat: base.lat + dLat,
    lng: base.lng + dLng,
    t: t0 + i * 2.4 * 60 * 1000,
  }));
}
