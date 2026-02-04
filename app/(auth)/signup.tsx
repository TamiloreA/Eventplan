import { SignupHeader, SignupInput } from '@/components/ui';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SignupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [phoneNumber, setPhoneNumber] = useState('');

  // Theme Colors
  const bgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';

  const isValid = phoneNumber.length >= 10;

  // Format phone number as user types
  const formatPhoneNumber = (text: string) => {
    const cleaned = text.replace(/[^\d+]/g, '');
    setPhoneNumber(cleaned);
  };

  const handleContinue = () => {
    router.push({
      pathname: '/(auth)/verify-otp',
      params: { phone: phoneNumber }
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            {/* Header */}
            <SignupHeader 
              title="Sign up" 
              currentStep={1} 
              totalSteps={3} 
            />

            {/* Main Content */}
            <View style={styles.mainContent}>
              {/* Top Section */}
              <View>
                <Animated.View entering={FadeInDown.delay(200).duration(500)}>
                  <Text style={[styles.title, { color: textColor }]}>
                    Enter your phone{'\n'}number
                  </Text>
                  <Text style={[styles.subtitle, { color: subtextColor }]}>
                    We'll send you a one-time verification code
                  </Text>
                </Animated.View>

                {/* Phone Input */}
                <Animated.View 
                  entering={FadeInDown.delay(300).duration(500)}
                  style={styles.inputWrapper}
                >
                  <SignupInput 
                    placeholder="+1 (555) 000-0000"
                    value={phoneNumber}
                    onChangeText={formatPhoneNumber}
                    keyboardType="phone-pad"
                    autoFocus
                  />
                </Animated.View>
              </View>

              {/* Bottom Button */}
              <Animated.View 
                entering={FadeInDown.delay(400).duration(500)}
                style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}
              >
                <TouchableOpacity 
                  style={[
                    styles.primaryBtn, 
                    { 
                      backgroundColor: isValid ? primaryBtnBg : (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'),
                    }
                  ]} 
                  activeOpacity={0.85}
                  onPress={handleContinue}
                  disabled={!isValid}
                >
                  <Text style={[
                    styles.primaryBtnText, 
                    { color: isValid ? primaryBtnText : subtextColor }
                  ]}>
                    Send me the code
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  mainContent: {
    flex: 1,
    paddingTop: 24,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 32,
    fontFamily: 'Montserrat_400Regular',
    lineHeight: 40,
    marginBottom: 12,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Montserrat_400Regular',
    lineHeight: 22,
    marginBottom: 32,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    marginTop: 8,
  },
  bottomContainer: {
    paddingTop: 16,
  },
  primaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontFamily: 'Montserrat_600SemiBold',
  },
});
