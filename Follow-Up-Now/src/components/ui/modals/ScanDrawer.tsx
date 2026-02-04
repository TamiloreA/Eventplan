import React, { useEffect } from 'react';
import { View, Text, Modal, StyleSheet, Pressable, Dimensions, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { X, QrCode, CreditCard } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_HEIGHT = SCREEN_HEIGHT * 0.35; // Adjust as needed
const DISMISS_THRESHOLD = 100;

interface ScanDrawerProps {
  visible: boolean;
  onClose: () => void;
  onScanQr: () => void;
  onScanCard: () => void;
}

export function ScanDrawer({ visible, onClose, onScanQr, onScanCard }: ScanDrawerProps) {
  const translateY = useSharedValue(DRAWER_HEIGHT);
  const context = useSharedValue({ y: 0 });

  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(0, { 
        duration: 500, 
        easing: Easing.out(Easing.cubic) 
      });
    } else {
      translateY.value = withTiming(DRAWER_HEIGHT, { 
        duration: 300, 
        easing: Easing.in(Easing.cubic) 
      });
    }
  }, [visible]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      const newTranslateY = context.value.y + event.translationY;
      translateY.value = Math.max(0, newTranslateY);
    })
    .onEnd((event) => {
      if (translateY.value > DISMISS_THRESHOLD || event.velocityY > 500) {
        translateY.value = withTiming(DRAWER_HEIGHT, { 
          duration: 300, 
          easing: Easing.in(Easing.cubic) 
        });
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, { damping: 20, stiffness: 300 });
      }
    });

  const animatedDrawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleBackdropPress = () => {
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
          <BlurView intensity={20} tint="dark" style={styles.blurView} />
        </Pressable>

        <GestureDetector gesture={panGesture}>
          <Animated.View style={[animatedDrawerStyle, styles.drawer]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.handleContainer}> 
                 <View style={styles.handle} />
              </View>
              <View style={styles.titleContainer}>
                  <Text style={styles.title}>Scan</Text>
                  {/* <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <X size={24} color="#111827" />
                  </TouchableOpacity> */}
              </View>
              <Text style={styles.subtitle}>Select a preferred capture method.</Text>
            </View>

            {/* Options Grid */}
            <View style={styles.optionsContainer}>
              <TouchableOpacity style={styles.optionButton} onPress={onScanQr}>
                <View style={styles.iconContainer}>
                  <QrCode size={32} color="#111827" />
                </View>
                <Text style={styles.optionLabel}>QR Code</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionButton} onPress={onScanCard}>
                <View style={styles.iconContainer}>
                  <CreditCard size={32} color="#111827" />
                </View>
                <Text style={styles.optionLabel}>Business Card</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  blurView: {
    flex: 1,
  },
  drawer: {
    height: DRAWER_HEIGHT,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB', // Gray-300
    borderRadius: 2,
  },
  header: {
    marginBottom: 32,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
    marginTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 0,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  optionButton: {
    flex: 1,
    alignItems: 'center',
  },
  iconContainer: {
    width: '100%',
    height: 111,
    aspectRatio: 1,
    backgroundColor: '#F9FAFB', // Gray-50
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
});
