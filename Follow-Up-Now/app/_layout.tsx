import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Required for OAuth redirect handling on iOS
WebBrowser.maybeCompleteAuthSession();

import { useColorScheme } from '@/components/ui/useColorScheme';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { BiometricGate } from '@/components/providers/BiometricGate';
import { GlobalScanModal } from '@/components/modals/GlobalScanModal';
import { ConnectModal } from '@/components/modals/ConnectModal';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../src/assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <ToastProvider>
          <BiometricGate>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              <Stack.Screen name="scan" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
              <Stack.Screen name="contact-details" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
              <Stack.Screen name="edit-contact" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="import-contacts" options={{ headerShown: false }} />
              <Stack.Screen name="calendar" options={{ headerShown: false }} />
              <Stack.Screen name="profile" options={{ headerShown: false }} />
              <Stack.Screen name="phone-email-management" options={{ headerShown: false }} />
              <Stack.Screen name="login-recovery" options={{ headerShown: false }} />
              <Stack.Screen name="ai-tools" options={{ headerShown: false }} />
              <Stack.Screen name="email-integration" options={{ headerShown: false }} />
              <Stack.Screen name="relationship-insights" options={{ headerShown: false }} />
              <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
              <Stack.Screen name="edit-followup" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="add-contact" options={{ headerShown: false }} />
            </Stack>
            <GlobalScanModal />
            <ConnectModal />
          </BiometricGate>
        </ToastProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

