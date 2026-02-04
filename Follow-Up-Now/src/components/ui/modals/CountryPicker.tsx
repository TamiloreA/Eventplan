import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Dimensions, Modal, StyleSheet, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { Search } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_HEIGHT = SCREEN_HEIGHT * 0.65;
const DISMISS_THRESHOLD = 100; // Pixels to drag down before dismissing

interface Country {
  name: string;
  code: string;
  flag: string;
}

const COUNTRIES: Country[] = [
  { name: 'United State of America', code: '+1', flag: '🇺🇸' },
  { name: 'Canada', code: '+1', flag: '🇨🇦' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
  { name: 'Germany', code: '+49', flag: '🇩🇪' },
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'Japan', code: '+81', flag: '🇯🇵' },
  { name: 'France', code: '+33', flag: '🇫🇷' },
  { name: 'Brazil', code: '+55', flag: '🇧🇷' },
  { name: 'Nigeria', code: '+234', flag: '🇳🇬' },
  { name: 'South Africa', code: '+27', flag: '🇿🇦' },
  { name: 'China', code: '+86', flag: '🇨🇳' },
  { name: 'Mexico', code: '+52', flag: '🇲🇽' },
  { name: 'Spain', code: '+34', flag: '🇪🇸' },
  { name: 'Italy', code: '+39', flag: '🇮🇹' },
];

interface CountryPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (country: Country) => void;
}

export function CountryPicker({ visible, onClose, onSelect }: CountryPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const translateY = useSharedValue(DRAWER_HEIGHT);
  const context = useSharedValue({ y: 0 });

  useEffect(() => {
    if (visible) {
      // Slow slide in animation (800ms)
      translateY.value = withTiming(0, { 
        duration: 800, 
        easing: Easing.out(Easing.cubic) 
      });
    } else {
      // Slide out animation
      translateY.value = withTiming(DRAWER_HEIGHT, { 
        duration: 500, 
        easing: Easing.in(Easing.cubic) 
      });
    }
  }, [visible]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      // Only allow dragging down (positive translationY)
      const newTranslateY = context.value.y + event.translationY;
      translateY.value = Math.max(0, newTranslateY);
    })
    .onEnd((event) => {
      // If dragged past threshold or with enough velocity, dismiss
      if (translateY.value > DISMISS_THRESHOLD || event.velocityY > 500) {
        translateY.value = withTiming(DRAWER_HEIGHT, { 
          duration: 300,
          easing: Easing.in(Easing.cubic) 
        });
        runOnJS(onClose)();
      } else {
        // Snap back to open position
        translateY.value = withSpring(0, { damping: 20, stiffness: 300 });
      }
    });

  const animatedDrawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const filteredCountries = COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.includes(searchQuery)
  );

  const handleSelect = (country: Country) => {
    onSelect(country);
    onClose();
  };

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
        {/* Blurred Backdrop - Pressable for dismiss */}
        <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
          <BlurView intensity={20} tint="dark" style={styles.blurView} />
        </Pressable>

        {/* Drawer with Pan Gesture */}
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[animatedDrawerStyle, styles.drawer]}>
            {/* Handle - visual indicator for dragging */}
            <View className="items-center pt-3 pb-2">
              <View className="w-10 h-1 bg-gray-300 rounded-full" />
            </View>

            {/* Title */}
            <View className="px-6 pb-4 pt-8">
              <Text className="text-[24px] font-[500] text-black">Choose country</Text>
            </View>

            {/* Search Input */}
            <View className="px-6 pb-4">
              <View className="flex-row items-center bg-gray-100 rounded-xl h-[40px] px-4">
                <Search size={18} color="#9CA3AF" />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search country"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 ml-3 text-black text-[14px] font-[400]"
                  style={{ 
                    paddingVertical: 0,
                    height: '100%',
                    textAlignVertical: 'center',
                  }}
                />
              </View>
            </View>

            {/* Country List */}
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.name}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 2 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item)}
                  className="flex-row items-center py-3 border-b border-gray-100"
                >
                  <Text className="text-2xl mr-4">{item.flag}</Text>
                  <Text className="text-black text-[14px] font-[400] flex-1">
                    {item.name} ({item.code})
                  </Text>
                </TouchableOpacity>
              )}
            />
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
  },
});



