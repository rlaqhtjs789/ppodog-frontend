import { useRouter } from 'expo-router';
import { Placeholder } from '../Placeholder';

/** S3 홈 — 앱의 얼굴. 지금은 산책 시작 진입만 연결(다음 슬라이스에서 디자인대로 채움). */
export function HomeScreen() {
  const router = useRouter();
  return (
    <Placeholder
      screen="S3"
      title="콩이랑 오늘,"
      subtitle="☀️ 산책하기 좋아요"
      actionLabel="🐾 산책 시작"
      onAction={() => router.push('/walk/active')}
    />
  );
}
