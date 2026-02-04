import { SignupHeader } from '@/components/ui';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Eye, EyeOff,
  Lock,
  Mail,
  User
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useColorScheme,
  View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CompleteProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Theme Colors
  const bgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? 'rgba(30,41,59,0.8)' : '#F1F5F9';
  const inputBorder = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.08)';
  const inputFocusBorder = '#7C3AED';
  const primaryBtnBg = isDark ? '#FFFFFF' : '#111827';
  const primaryBtnText = isDark ? '#000000' : '#FFFFFF';
  const accentPurple = '#7C3AED';

  const handleComplete = () => {
    // TODO: Complete signup and navigate to main app
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          {/* Header */}
          <SignupHeader 
            title="Sign up" 
            currentStep={3} 
            totalSteps={3} 
          />

          {/* Scrollable Content */}
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <Animated.View entering={FadeInDown.delay(200).duration(500)}>
              <Text style={[styles.title, { color: textColor }]}>
                Complete your{'\n'}profile
              </Text>
              <Text style={[styles.subtitle, { color: subtextColor }]}>
                Just a few more details to get you started
              </Text>
            </Animated.View>

            {/* Form */}
            <Animated.View 
              entering={FadeInDown.delay(300).duration(500)}
              style={styles.form}
            >
              {/* Full Name */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: subtextColor }]}>Full Name</Text>
                <View style={[
                  styles.inputContainer, 
                  { 
                    backgroundColor: inputBg,
                    borderWidth: 1.5,
                    borderColor: focusedInput === 'name' ? inputFocusBorder : inputBorder,
                  }
                ]}>
                  <User size={20} color={focusedInput === 'name' ? inputFocusBorder : subtextColor} />
                  <TextInput 
                    style={[styles.input, { color: textColor }]} 
                    placeholder="John Doe"
                    placeholderTextColor={subtextColor}
                    autoCapitalize="words"
                    autoComplete="name"
                    onFocus={() => setFocusedInput('name')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: subtextColor }]}>Email Address</Text>
                <View style={[
                  styles.inputContainer, 
                  { 
                    backgroundColor: inputBg,
                    borderWidth: 1.5,
                    borderColor: focusedInput === 'email' ? inputFocusBorder : inputBorder,
                  }
                ]}>
                  <Mail size={20} color={focusedInput === 'email' ? inputFocusBorder : subtextColor} />
                  <TextInput 
                    style={[styles.input, { color: textColor }]} 
                    placeholder="you@example.com"
                    placeholderTextColor={subtextColor}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: subtextColor }]}>Password</Text>
                <View style={[
                  styles.inputContainer, 
                  { 
                    backgroundColor: inputBg,
                    borderWidth: 1.5,
                    borderColor: focusedInput === 'password' ? inputFocusBorder : inputBorder,
                  }
                ]}>
                  <Lock size={20} color={focusedInput === 'password' ? inputFocusBorder : subtextColor} />
                  <TextInput 
                    style={[styles.input, { color: textColor }]} 
                    placeholder="Create a password"
                    placeholderTextColor={subtextColor}
                    secureTextEntry={!showPassword}
                    autoComplete="password-new"
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color={subtextColor} />
                    ) : (
                      <Eye size={20} color={subtextColor} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Terms */}
              <TouchableOpacity 
                style={styles.checkboxRow} 
                onPress={() => setAgreedToTerms(!agreedToTerms)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.checkbox, 
                  { 
                    borderColor: agreedToTerms ? accentPurple : subtextColor,
                    backgroundColor: agreedToTerms ? accentPurple : 'transparent'
                  }
                ]}>
                  {agreedToTerms && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
                <Text style={[styles.termsText, { color: subtextColor }]}>
                  I agree to the{' '}
                  <Text style={{ color: accentPurple }}>Terms</Text>
                  {' '}&{' '}
                  <Text style={{ color: accentPurple }}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>

          {/* Bottom Button */}
          <Animated.View 
            entering={FadeInDown.delay(400).duration(500)}
            style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}
          >
            <TouchableOpacity 
              style={[styles.primaryBtn, { backgroundColor: primaryBtnBg }]} 
              activeOpacity={0.85}
              onPress={handleComplete}
            >
              <Text style={[styles.primaryBtnText, { color: primaryBtnText }]}>
                Create my account
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Montserrat_600SemiBold',
    lineHeight: 40,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Montserrat_400Regular',
    lineHeight: 22,
    marginBottom: 24,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontFamily: 'Montserrat_500Medium',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    borderRadius: 16,
    gap: 12,
  },
  input: {
    flex: 1,
    fontFamily: 'Montserrat_400Regular',
    fontSize: 16,
    height: '100%',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Montserrat_400Regular',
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
