import { useRouter } from 'expo-router';
import { Placeholder } from '../Placeholder';

/**
 * S6 산책 중 — 지도 위 발도장 경로 + 시간/거리 + 종료.
 * 지금은 흐름 확인용 스텁. 다음 슬라이스에서 실제 GPS 트래킹 연결.
 */
export function WalkActiveScreen() {
  const router = useRouter();
  return (
    <Placeholder
      screen="S6"
      title="산책 중"
      subtitle="발도장 경로가 여기 찍혀요"
      actionLabel="종료"
      onAction={() => router.replace('/walk/1')}
    />
  );
}
