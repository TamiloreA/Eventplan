import { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useScanModal } from '@/store/scanModalStore';
import React from 'react';

// This tab triggers the global scan modal and immediately goes back
export default function ScanTrigger() {
  const router = useRouter();
  const { showScanModal } = useScanModal();

  // When this tab is focused, show the modal and go back to previous tab
  useFocusEffect(
    React.useCallback(() => {
      // Show the global scan modal
      showScanModal();
      
      // Go back to previous tab so user sees modal over that content
      setTimeout(() => {
        if (router.canGoBack()) {
          router.back();
        }
      }, 50);

      return () => {};
    }, [showScanModal, router])
  );

  // Return empty view - this screen is never actually visible
  return <View style={{ flex: 1, backgroundColor: 'transparent' }} />;
}
