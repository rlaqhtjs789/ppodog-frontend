import { useRouter } from 'expo-router';
import { Placeholder } from '../Placeholder';

/**
 * S2 강아지 등록 — 이름→견종→생일→성별→몸무게 스텝 플로우.
 * 지금은 흐름 확인용 스텁. 다음 슬라이스에서 dogService.create 로 로컬 저장까지 구현.
 */
export function RegisterScreen() {
  const router = useRouter();
  return (
    <Placeholder
      screen="S2"
      title="강아지 등록"
      subtitle="이름 → 견종 → 생일 → 성별 → 몸무게 (스텝)"
      actionLabel="등록 완료 → 홈"
      onAction={() => router.replace('/(tabs)')}
    />
  );
}
