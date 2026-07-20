import { useLocalSearchParams, useRouter } from 'expo-router';
import { Placeholder } from '../Placeholder';

/**
 * S7 산책 완료 / 상세 — 완료 직후와 기록 상세 겸용.
 * 지금은 흐름 확인용 스텁.
 */
export function WalkDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Placeholder
      screen="S7"
      title="오늘도 뽀독 완료 🐾"
      subtitle={`산책 #${id ?? '-'} · 경로/통계/사진이 들어올 자리`}
      actionLabel="홈으로"
      onAction={() => router.replace('/(tabs)')}
    />
  );
}
