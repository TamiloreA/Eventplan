import { Stack } from 'expo-router';
import PhoneNumberScreen from '@/features/auth/screens/PhoneNumberScreen';

export default function PhoneNumberRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PhoneNumberScreen />
    </>
  );
}
