import { useOnboardingStore } from '@/store/useOnboardingStore';
import { Redirect } from 'expo-router';

export default function Index() {
  const { hasCompletedOnboarding } = useOnboardingStore();

  if (!hasCompletedOnboarding) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
