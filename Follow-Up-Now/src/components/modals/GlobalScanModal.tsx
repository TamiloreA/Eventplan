import React from 'react';
import { useRouter } from 'expo-router';
import { ScanDrawer } from '@/components/ui/modals/ScanDrawer';
import { useScanModal } from '@/store/scanModalStore';

export const GlobalScanModal: React.FC = () => {
  const router = useRouter();
  const { isVisible, hideScanModal } = useScanModal();

  const handleClose = () => {
    hideScanModal();
  };

  const handleScanQr = () => {
    console.log('Navigating to scan QR');
    hideScanModal();
    // Use setTimeout to ensure modal is closed before navigation
    setTimeout(() => {
      router.push('/scan?mode=qr');
    }, 100);
  };

  const handleScanCard = () => {
    console.log('Navigating to scan Card');
    hideScanModal();
    // Use setTimeout to ensure modal is closed before navigation
    setTimeout(() => {
      router.push('/scan?mode=card');
    }, 100);
  };

  return (
    <ScanDrawer 
      visible={isVisible}
      onClose={handleClose}
      onScanQr={handleScanQr}
      onScanCard={handleScanCard}
    />
  );
};

export default GlobalScanModal;
