import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function Index() {
  const { isAuthenticated, tokens } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Small delay to allow persisted state to hydrate
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Show loading while checking auth state
  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#FFD710" />
      </View>
    );
  }

  // If user is authenticated with valid tokens, go to home
  if (isAuthenticated && tokens?.accessToken) {
    return <Redirect href="/(tabs)" />;
  }

  // Otherwise, show onboarding
  return <Redirect href="/onboarding" />;
}
