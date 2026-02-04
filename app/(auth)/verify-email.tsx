import { SignupHeader, SignupInput } from '@/components/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');

  // Theme Colors
  const bgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';

  // Basic email validation
  const isValidEmail = email.includes('@') && email.includes('.');

  const handleContinue = () => {
    router.push({
      pathname: '/(auth)/verify-email-otp',
      params: { phone, email }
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
            {/* Header - Step 2 starts here */}
            <SignupHeader 
              title="Sign up" 
              currentStep={2} 
              totalSteps={3} 
            />

            {/* Main Content */}
            <View style={styles.mainContent}>
              {/* Top Section */}
              <View>
                <Animated.View entering={FadeInDown.delay(200).duration(500)}>
                  <Text style={[styles.title, { color: textColor }]}>
                    Enter your email
                  </Text>
                  <Text style={[styles.subtitle, { color: subtextColor }]}>
                    Enter your email to link it to the number
                  </Text>
                </Animated.View>

                {/* Email Input */}
                <Animated.View 
                  entering={FadeInDown.delay(300).duration(500)}
                  style={styles.inputWrapper}
                >
                  <SignupInput 
                    placeholder="example@email.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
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
                      backgroundColor: isValidEmail ? primaryBtnBg : (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'),
                    }
                  ]} 
                  activeOpacity={0.85}
                  onPress={handleContinue}
                  disabled={!isValidEmail}
                >
                  <Text style={[
                    styles.primaryBtnText, 
                    { color: isValidEmail ? primaryBtnText : subtextColor }
                  ]}>
                    Confirm email with code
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
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Montserrat_400Regular',
    lineHeight: 22,
    marginBottom: 32,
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
