import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { ScanCardIcon } from '@/components/ui/icons/HomeIcons';
import { ScanDrawer } from '@/components/ui/modals/ScanDrawer';

interface FloatingScanButtonProps {
  children: React.ReactNode;
}

export const FloatingScanButton: React.FC<FloatingScanButtonProps> = ({ children }) => {
  const [isScanDrawerVisible, setIsScanDrawerVisible] = useState(false);
  const router = useRouter();

  const handleScanPress = () => {
    setIsScanDrawerVisible(true);
  };

  const handleCloseScanDrawer = () => {
    setIsScanDrawerVisible(false);
  };

  const handleScanQr = () => {
    setIsScanDrawerVisible(false);
    router.push('/scan?mode=qr');
  };

  const handleScanCard = () => {
    setIsScanDrawerVisible(false);
    router.push('/scan?mode=card');
  };

  return (
    <View style={styles.container}>
      {/* Tab navigation content */}
      {children}

      {/* Floating Scan Button */}
      <View style={styles.floatingButtonContainer}>
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={handleScanPress}
          activeOpacity={0.8}
        >
          <BlurView intensity={80} tint="dark" style={styles.blurBackground}>
            <View style={styles.iconContainer}>
              <ScanCardIcon size={24} color="#FFD700" />
            </View>
          </BlurView>
        </TouchableOpacity>
      </View>

      {/* Scan Drawer Modal */}
      <ScanDrawer 
        visible={isScanDrawerVisible} 
        onClose={handleCloseScanDrawer}
        onScanQr={handleScanQr}
        onScanCard={handleScanCard}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 90,
    right: 20,
    zIndex: 1000,
  },
  scanButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  blurBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FloatingScanButton;
