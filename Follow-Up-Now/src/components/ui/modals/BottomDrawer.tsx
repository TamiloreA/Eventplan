import React, { useEffect } from 'react';
import { View, Modal, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 100;

interface BottomDrawerProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  height?: number; // Height as percentage of screen (0-1) or fixed pixels
  blurIntensity?: number;
}

export function BottomDrawer({ 
  visible, 
  onClose, 
  children, 
  height = 0.45,
  blurIntensity = 20 
}: BottomDrawerProps) {
  // Calculate drawer height - if < 1, treat as percentage; otherwise as fixed pixels
  const DRAWER_HEIGHT = height < 1 ? SCREEN_HEIGHT * height : height;
  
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
  }, [visible, DRAWER_HEIGHT]);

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
          <BlurView intensity={blurIntensity} tint="dark" style={styles.blurView} />
        </Pressable>

        <GestureDetector gesture={panGesture}>
          <Animated.View style={[animatedDrawerStyle, styles.drawer, { minHeight: DRAWER_HEIGHT }]}>
            {/* Handle */}
            <View style={styles.handleContainer}>
              <View style={styles.handle} />
            </View>
            
            {/* Content */}
            {children}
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
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
});
