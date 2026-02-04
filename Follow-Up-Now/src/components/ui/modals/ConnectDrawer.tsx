import React, { useEffect } from 'react';
import { View, Text, Modal, StyleSheet, Pressable, Dimensions, TouchableOpacity, Linking } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { CallIcon, EmailIcon, SmsIcon } from '@/components/ui/icons/ConnectIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Contact } from '@/features/contacts/api/contactsApi';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_HEIGHT = SCREEN_HEIGHT * 0.35;
const DISMISS_THRESHOLD = 100;

interface ConnectDrawerProps {
  visible: boolean;
  contact: Contact | null;
  onClose: () => void;
}

export function ConnectDrawer({ visible, contact, onClose }: ConnectDrawerProps) {
  const translateY = useSharedValue(DRAWER_HEIGHT);
  const context = useSharedValue({ y: 0 });

  const phoneNumber = contact?.phoneNumbers?.[0]?.value;
  const email = contact?.emails?.[0]?.value;
  const linkedIn = contact?.linkedIn;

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

  const handleCall = () => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
      onClose();
    }
  };

  const handleEmail = () => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
      onClose();
    }
  };

  const handleSMS = () => {
    if (phoneNumber) {
      Linking.openURL(`sms:${phoneNumber}`);
      onClose();
    }
  };

  const handleWhatsApp = () => {
    if (phoneNumber) {
      Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
      onClose();
    }
  };

  const handleInstagram = () => {
    Linking.openURL('instagram://');
    onClose();
  };

  const handleLinkedIn = () => {
    if (linkedIn) {
      Linking.openURL(`https://${linkedIn}`);
    } else {
      Linking.openURL('https://linkedin.com');
    }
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
                  <Text style={styles.title}>Connect</Text>
              </View>
              <Text style={styles.subtitle}>Select a preferred connection method.</Text>
            </View>

            {/* Options Row 1 */}
            <View style={styles.optionsContainer}>
              <TouchableOpacity 
                style={[styles.optionButton, !phoneNumber && styles.optionDisabled]} 
                onPress={handleCall}
                disabled={!phoneNumber}
              >
                <View style={[styles.iconContainer, styles.iconGray]}>
                  <CallIcon size={24} color="#4A5565" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.optionButton, !email && styles.optionDisabled]} 
                onPress={handleEmail}
                disabled={!email}
              >
                <View style={[styles.iconContainer, styles.iconGray]}>
                  <EmailIcon size={24} color="#4A5565" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.optionButton, !phoneNumber && styles.optionDisabled]} 
                onPress={handleSMS}
                disabled={!phoneNumber}
              >
                <View style={[styles.iconContainer, styles.iconGray]}>
                  <SmsIcon size={24} color="#4A5565" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Options Row 2 */}
            <View style={styles.optionsContainer}>
              <TouchableOpacity style={styles.optionButton} onPress={handleWhatsApp}>
                <View style={[styles.iconContainer, styles.iconWhatsApp]}>
                  <FontAwesome name="whatsapp" size={28} color="#00A63E" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionButton} onPress={handleInstagram}>
                <View style={[styles.iconContainer, styles.iconInstagram]}>
                  <FontAwesome name="instagram" size={28} color="#E1306C" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionButton} onPress={handleLinkedIn}>
                <View style={[styles.iconContainer, styles.iconLinkedIn]}>
                  <FontAwesome name="linkedin" size={28} color="#0A66C2" />
                </View>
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
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  header: {
    marginBottom: 24,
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
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 16,
  },
  optionButton: {
    alignItems: 'center',
  },
  optionDisabled: {
    // opacity: 0.4,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconGray: {
    backgroundColor: '#F9FAFB',
  },
  iconWhatsApp: {
    backgroundColor: '#F9FAFB',
  },
  iconInstagram: {
    backgroundColor: '#F9FAFB',
  },
  iconLinkedIn: {
    backgroundColor: '#F9FAFB',
  },
});
