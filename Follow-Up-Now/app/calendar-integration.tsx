import CalendarIntegrationScreen from '@/features/calendar/screens/CalendarIntegrationScreen';
import { Stack } from 'expo-router';

export default function CalendarIntegrationRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CalendarIntegrationScreen />
    </>
  );
}
