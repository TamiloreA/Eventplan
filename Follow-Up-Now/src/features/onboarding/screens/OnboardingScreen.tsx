import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, SafeAreaView, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Gesture, GestureDetector, Directions } from 'react-native-gesture-handler';
import Animated, { FadeInRight, FadeOutLeft, FadeInLeft, FadeOutRight, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { runOnJS } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { PrimaryButton, SkipButton } from '@/components/ui/buttons';

const SLIDES = [
  {
    id: 1,
    image: require('@/assets/images/onboarding-first.png'),
    title: "Add Contacts\nInstantly",
    description: "Scan Paper and Digital business cards, QR\ncodes from Linkedin, Instagram &\nWhatsapp, and import from contacts",
    imagePos: { bottomRatio: -0.09, heightRatio: 0.70 }
  },
  {
    id: 2,
    image: require('@/assets/images/onboarding-middle.png'),
    title: "Follow up the next day every time",
    description: "Automate personalized email and SMS\nmessages, and choose exactly when they’re\nsent.",
    imagePos: { bottomRatio: 0.06, heightRatio: 0.55 }
  },
  {
    id: 3,
    image: require('@/assets/images/onboarding-3.png'),
    title: "Maintain Your\nRelationships",
    description: "Keep track of every connection with AI-\npowered contact enrichment and smart\ncategorization.",
    imagePos: { bottomRatio: 0.05, heightRatio: 0.55 }
  }
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const currentSlide = SLIDES[currentIndex];

  // Calculate responsive image position and size
  const imageBottom = currentSlide.imagePos.bottomRatio * height;
  const imageHeight = currentSlide.imagePos.heightRatio * height;

  // Responsive font size based on screen width
  const titleFontSize = Math.min(43, width * 0.11);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setDirection('next');
      setCurrentIndex(currentIndex + 1);
    } else {
      // Navigate to Create Account screen
      router.push('/(auth)/create-account');
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
        setDirection('prev');
        setCurrentIndex(currentIndex - 1);
    }
  }

  const handleSkip = () => {
      // Handle skip
      console.log('Skipped');
  }

  const nextSwipe = Gesture.Fling().direction(Directions.LEFT).onEnd(() => {
    runOnJS(handleNext)();
  });

  const prevSwipe = Gesture.Fling().direction(Directions.RIGHT).onEnd(() => {
    runOnJS(handlePrev)();
  });

  const composed = Gesture.Simultaneous(nextSwipe, prevSwipe);

  // Animation configuration based on direction
  const entering = direction === 'next' ? FadeInRight.duration(500) : FadeInLeft.duration(500);
  const exiting = direction === 'next' ? FadeOutLeft.duration(500) : FadeOutRight.duration(500);

  return (
    <GestureDetector gesture={composed}>
    <View className="flex-1 bg-[#FFF9F2]">
      <StatusBar style="dark" />
      <Animated.View 
        key={`image-${currentSlide.id}`}
        entering={FadeInRight.duration(600).springify()}
        exiting={FadeOutLeft.duration(600)}
        className="absolute w-full z-0 items-center justify-center mx-auto" 
        style={{ bottom: imageBottom, height: imageHeight }}
      >
          <Image 
          source={currentSlide.image} 
          className="w-full h-full px-0"
          resizeMode="cover"
        />
      </Animated.View>

      <SafeAreaView className="flex-1 z-10">
        {/* Header - Pagination Dots (left) and Skip (right) */}
        <View className="px-6 pt-2 flex-row justify-between items-center">
          {/* Pagination Dots - Top Left */}
          <View className="flex-row space-x-1.5">
              {SLIDES.map((_, index) => (
                  <Animated.View 
                      key={index} 
                      className={`h-2 rounded-full ${index === currentIndex ? 'w-5 bg-[#FFD710]' : 'w-2 bg-[#6f5e091a] opacity-40'}`} 
                      layout={FadeInRight}
                  />
              ))}
          </View>

          {/* Skip Button - Top Right */}
          <SkipButton onPress={handleSkip} />
        </View>

        {/* Content Container */}
        <View className="flex-1 pt-8 relative">
          <View className="px-6 ">
            <Animated.View 
                key={`title-${currentSlide.id}`} 
                entering={entering} 
                exiting={exiting}
            >
                <Text style={{ fontSize: titleFontSize, lineHeight: titleFontSize * 1.1 }} className="font-serif text-black mb-4">
                {currentSlide.title}
                </Text>
            </Animated.View>

            <Animated.View 
                key={`desc-${currentSlide.id}`} 
                entering={entering.delay(100)} 
                exiting={exiting}
            >
                <Text className="text-[#4A5565] text-lg leading-relaxed mb-6 pr-4">
                {currentSlide.description}
                </Text>
            </Animated.View>
          </View>

          {/* Footer Overlay - Button Only */}
          <View className="absolute bottom-10 left-0 right-0 px-6 items-center">
            {/* Next Button */}
            <PrimaryButton 
                title={currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
                onPress={handleNext}
                className="mb-8"
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
    </GestureDetector>
  );
}
