import { Stack } from 'expo-router';
import VerifyOtpScreen from '@/features/auth/screens/VerifyOtpScreen';

export default function VerifyOtpRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <VerifyOtpScreen />
    </>
  );
}
