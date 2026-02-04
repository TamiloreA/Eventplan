import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming, 
  withSequence,
  withDelay,
  runOnJS,
  FadeIn
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Check, X, AlertCircle } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface SimpleToastProps {
  visible: boolean;
  onClose?: () => void;
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

export const SimpleToast: React.FC<SimpleToastProps> = ({ 
  visible, 
  onClose,
  message,
  type = 'success',
  duration = 3000,
}) => {
  // Shared Values - same as DynamicSuccessToast
  const width = useSharedValue(50);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-50);
  const panY = useSharedValue(0);

  // Icon and colors based on type
  const icons = {
    success: Check,
    error: X,
    info: AlertCircle,
  };

  const iconColors = {
    success: '#FFD700', // Yellow for success (matching original)
    error: '#EF4444',   // Red for error
    info: '#3B82F6',    // Blue for info
  };

  const Icon = icons[type];
  const iconBgColor = iconColors[type];

  // Pan Gesture for swipe to dismiss
  const panGesture = Gesture.Pan()
    .onChange((event) => {
      if (event.translationY < 0) {
        panY.value = event.translationY;
      } else {
        panY.value = event.translationY * 0.1;
      }
    })
    .onEnd((event) => {
      if (event.translationY < -40 || event.velocityY < -500) {
        if (onClose) runOnJS(onClose)();
      } else {
        panY.value = withSpring(0);
      }
    });

  useEffect(() => {
    if (visible) {
      width.value = 50;
      translateY.value = -50;
      opacity.value = 1;
      panY.value = 0;

      translateY.value = withSpring(Platform.OS === 'ios' ? 60 : 40, { damping: 18, stiffness: 120 });
      
      // Trigger haptic based on toast type
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
      
      width.value = withSequence(
        withDelay(100, withSpring(280, { damping: 18, stiffness: 120 }))
      );

      // Auto-close
      if (onClose && duration > 0) {
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
      }
    } else {
      translateY.value = withTiming(-50, { duration: 300 });
      width.value = withTiming(50, { duration: 300 });
      opacity.value = withDelay(200, withTiming(0));
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    opacity: opacity.value,
    transform: [{ translateY: translateY.value + panY.value }],
  }));

  if (!visible && opacity.value === 0) return null;

  return (
    <View style={styles.rootContainer} pointerEvents="box-none">
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.container, animatedStyle]}>
          <Pressable style={styles.pressable} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onClose?.();
          }}>
            {/* Pill Content */}
            <View style={styles.pillContent}>
              <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
                <Icon size={18} color="#000" strokeWidth={3} />
              </View>
              <View style={styles.textContainer}>
                <Animated.Text style={styles.text} numberOfLines={1}>
                  {message}
                </Animated.Text>
                <Animated.Text entering={FadeIn.delay(600)} style={styles.hintText}>
                  Tap to dismiss
                </Animated.Text>
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  container: {
    position: 'absolute',
    top: 0,
    backgroundColor: '#000',
    borderRadius: 22,
    height: 44,
    zIndex: 10000,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  pressable: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  pillContent: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 12,
    width: '100%',
    position: 'absolute',
    top: 0,
    justifyContent: 'center',
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  hintText: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: -2,
  },
});

export default SimpleToast;
