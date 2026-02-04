import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, Pressable, TouchableOpacity } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming, 
  withSequence,
  withDelay,
  runOnJS,
  Easing,
  FadeIn
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Check } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DynamicSuccessToastProps {
  visible: boolean;
  onClose?: () => void;
  message?: string;
  onAction1?: () => void;
  onAction2?: () => void;
}

export const DynamicSuccessToast: React.FC<DynamicSuccessToastProps> = ({ 
  visible, 
  onClose,
  message = "Contact Imported",
  onAction1,
  onAction2
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Shared Values
  const width = useSharedValue(50);
  const height = useSharedValue(44);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-50);
  const panY = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const backdropOpacity = useSharedValue(0);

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
      setIsExpanded(false);
      width.value = 50;
      height.value = 44;
      translateY.value = -50;
      opacity.value = 1;
      contentOpacity.value = 0;
      panY.value = 0;
      backdropOpacity.value = withTiming(1, { duration: 500 });

      translateY.value = withSpring(Platform.OS === 'ios' ? 60 : 40, { damping: 18, stiffness: 120 });
      
      // Trigger success haptic when toast appears
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      width.value = withSequence(
          withDelay(100, withSpring(220, { damping: 18, stiffness: 120 }))
      );

      // Auto-close if not expanded
      if (onClose && !isExpanded) {
         // setTimeout(onClose, 4000); 
      }

    } else {
      translateY.value = withTiming(-50, { duration: 300 });
      width.value = withTiming(50, { duration: 300 });
      opacity.value = withDelay(200, withTiming(0));
      backdropOpacity.value = withTiming(0, { duration: 300 });
    }
  }, [visible]);

  useEffect(() => {
    if (visible) {
        if (isExpanded) {
            // Expansion
            width.value = withSpring(SCREEN_WIDTH - 24, { damping: 18, stiffness: 100 });
            height.value = withSpring(320, { damping: 18, stiffness: 100 }); // Increased for text
            contentOpacity.value = withDelay(100, withTiming(1, { duration: 200 }));
        } else {
            // Collapse
            width.value = withTiming(220, { duration: 300, easing: Easing.out(Easing.quad) });
            height.value = withTiming(44, { duration: 300, easing: Easing.out(Easing.quad) });
            contentOpacity.value = withTiming(0, { duration: 150 });
        }
    }
  }, [isExpanded, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    opacity: opacity.value,
    transform: [{ translateY: translateY.value + panY.value }],
  }));

  const expandedContentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));
  
  const backdropStyle = useAnimatedStyle(() => ({
      opacity: backdropOpacity.value
  }));

  if (!visible && opacity.value === 0) return null;

  return (
    <View style={styles.rootContainer} pointerEvents="box-none">
      
      {/* Blurred Backdrop */}
      <Animated.View style={[styles.backdropContainer, backdropStyle]}>
         <Pressable style={StyleSheet.absoluteFill} onPress={() => {
             if (isExpanded) setIsExpanded(false); // Collapse on background tap
             // Optional: dismiss if not expanded? User might want that. 
             // For now, adhere to "tap on toast to expand" logic, so maybe background tap does nothing unless expanded?
         }}>
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
         </Pressable>
      </Animated.View>

      <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.container, animatedStyle]}>
            <Pressable 
              style={styles.pressable}
              onLongPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setIsExpanded(true);
              }}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsExpanded(!isExpanded);
              }}
              delayLongPress={200}
            >
              {/* Pill Content */}
              <View style={styles.pillContent}>
                  <View style={styles.iconContainer}>
                      <Check size={18} color="#000" strokeWidth={3} />
                  </View>
                  <View>
                      <Animated.Text style={styles.text} numberOfLines={1}>
                          {message}
                      </Animated.Text>
                      {!isExpanded && (
                          <Animated.Text entering={FadeIn.delay(600)} style={styles.hintText}>
                              Tap to view options
                          </Animated.Text>
                      )}
                  </View>
              </View>

              {/* Expanded Content */}
              <Animated.View style={[styles.expandedContent, expandedContentStyle]}>
                  <Text style={styles.expandedSubtitle}>
                      You can now follow-up call, text{'\n'}and mail your contacts
                  </Text>

                  <View style={styles.successButtons}>
                      {onAction1 && (
                          <TouchableOpacity 
                              style={styles.outlineButton} 
                              onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                onAction1?.();
                              }}
                          >
                              <Text style={styles.outlineButtonText}>Send a first follow-up message</Text>
                          </TouchableOpacity>
                      )}

                      {onAction2 && (
                          <TouchableOpacity 
                              style={styles.primaryButton}
                              onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                onAction2?.();
                              }}
                          >
                              <Text style={styles.primaryButtonText}>Send a reconnection message</Text>
                          </TouchableOpacity>
                      )}
                  </View>
              </Animated.View>
            </Pressable>
          </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: 'center', // Center the toast horizontally
    pointerEvents: 'box-none',
  },
  backdropContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  backdrop: { // Deprecated but might be refd
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    position: 'absolute',
    top: 0,
    backgroundColor: '#000',
    borderRadius: 22,
    zIndex: 1000,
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
    justifyContent: 'center', // Center pill content roughly
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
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
  expandedContent: {
    marginTop: 60,
    paddingHorizontal: 20,
    width: '100%',
    alignItems: 'center',
  },
  expandedSubtitle: {
    color: '#9CA3AF', // Gray-400
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  successButtons: {
    width: '100%',
    gap: 12,
  },
  outlineButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#374151', // Dark grey border
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2937', // Dark background
  },
  outlineButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#FFD700', // Yellow
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
});
