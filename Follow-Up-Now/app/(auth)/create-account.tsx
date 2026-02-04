import { Stack } from 'expo-router';
import CreateAccountScreen from '@/features/auth/screens/CreateAccountScreen';

export default function CreateAccountRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CreateAccountScreen />
    </>
  );
}
