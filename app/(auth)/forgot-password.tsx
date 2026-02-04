import { BackButton, SignupInput } from '@/components/ui';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Image,
  Keyboard,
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

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');

  // Theme Colors
  const topBgColor = isDark ? '#1E293B' : '#E2E8F0';
  const contentBgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';

  // Basic email validation
  const isValidEmail = email.includes('@') && email.includes('.');

  const handleSendEmail = () => {
    Keyboard.dismiss();
    console.log('Sending reset email to:', email);
  };

  const handleBackToLogin = () => {
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: topBgColor }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Top Section with Illustration */}
      <SafeAreaView edges={['top']} style={styles.topSection}>
        <Animated.View 
          entering={FadeInDown.delay(100).duration(400)}
          style={styles.header}
        >
          <BackButton />
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(150).duration(500)}
          style={styles.illustrationContainer}
        >
          <Image 
            source={require('../../assets/images/forgot-password-illustration.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </Animated.View>
      </SafeAreaView>

      {/* Bottom Content Section - Fixed position with border radius */}
      <View style={[styles.contentCard, { backgroundColor: contentBgColor }]}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 20}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          >
            {/* Title & Subtitle */}
            <Animated.View entering={FadeInDown.delay(200).duration(500)}>
              <Text style={[styles.title, { color: textColor }]}>
                Forgot Password
              </Text>
              <Text style={[styles.subtitle, { color: subtextColor }]}>
                Enter the email associated with your account and we'll send an email with instructions to reset your password.
              </Text>
            </Animated.View>

            {/* Email Input */}
            <Animated.View 
              entering={FadeInDown.delay(300).duration(500)}
              style={styles.inputSection}
            >
              <Text style={[styles.label, { color: textColor }]}>Email</Text>
              <SignupInput 
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </Animated.View>

            {/* Buttons */}
            <Animated.View 
              entering={FadeInDown.delay(400).duration(500)}
              style={styles.buttonSection}
            >
              <TouchableOpacity 
                style={[
                  styles.primaryBtn, 
                  { 
                    backgroundColor: isValidEmail ? primaryBtnBg : (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'),
                  }
                ]} 
                activeOpacity={0.85}
                onPress={handleSendEmail}
                disabled={!isValidEmail}
              >
                <Text style={[
                  styles.primaryBtnText, 
                  { color: isValidEmail ? primaryBtnText : subtextColor }
                ]}>
                  Send email
                </Text>
              </TouchableOpacity>

              {/* Back to Login Link */}
              <View style={styles.backToLoginContainer}>
                <View style={[styles.dividerLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
                <TouchableOpacity onPress={handleBackToLogin} activeOpacity={0.7}>
                  <Text style={[styles.backToLoginText, { color: subtextColor }]}>
                    Back to login
                  </Text>
                </TouchableOpacity>
                <View style={[styles.dividerLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]} />
              </View>
            </Animated.View>
            
            {/* Bottom padding for safe area */}
            <View style={{ height: Math.max(insets.bottom, 24) }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  illustrationContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  illustration: {
    width: 220,
    height: 180,
  },
  contentCard: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Montserrat_400Regular',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Montserrat_400Regular',
    lineHeight: 22,
    marginBottom: 32,
  },
  inputSection: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
    marginBottom: 12,
  },
  buttonSection: {
    gap: 24,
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
  backToLoginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  backToLoginText: {
    fontSize: 14,
    fontFamily: 'Montserrat_400Regular',
  },
});
