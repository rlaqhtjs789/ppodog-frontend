import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components';
import { authSession } from '@/features/auth';
import { dogApi } from '@/features/dog';
import { OnboardingScreen } from '@/screens';

export default function EntryScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<'checking' | 'guest' | 'error'>('checking');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!(await authSession.restore())) {
          if (active) setStatus('guest');
          return;
        }
        const dogs = await dogApi.findAll();
        if (active) router.replace(dogs.length > 0 ? '/(tabs)' : '/register');
      } catch {
        if (active) setStatus('error');
      }
    })();
    return () => { active = false; };
  }, [attempt, router]);

  if (status === 'guest') return <OnboardingScreen />;
  if (status === 'error') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
        <Text center>로그인 상태를 확인하지 못했어요.</Text>
        <Button label="다시 시도" onPress={() => { setStatus('checking'); setAttempt((n) => n + 1); }} />
      </View>
    );
  }
  return null;
}
