import { SignupHeader } from '@/components/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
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

const { width } = Dimensions.get('window');
const OTP_LENGTH = 4;

export default function VerifyOTPScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Theme Colors
  const bgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const subtextColor = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? 'rgba(30,41,59,0.8)' : '#F1F5F9';
  const activeBorder = '#7C3AED';

  // Get last 4 digits of phone number
  const lastFourDigits = phone ? phone.slice(-4) : '0000';

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    
    // Handle paste
    if (value.length > 1) {
      const pastedCode = value.slice(0, OTP_LENGTH).split('');
      pastedCode.forEach((digit, i) => {
        if (i < OTP_LENGTH) {
          newOtp[i] = digit;
        }
      });
      setOtp(newOtp);
      const nextIndex = Math.min(pastedCode.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
      setActiveIndex(nextIndex);
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      setActiveIndex(index + 1);
    }

    // Auto-verify when complete
    if (value && index === OTP_LENGTH - 1) {
      const fullOtp = [...newOtp];
      fullOtp[index] = value;
      if (fullOtp.every(digit => digit !== '')) {
        setTimeout(() => {
          // Navigate to Step 2: Email entry
          router.push({
            pathname: '/(auth)/verify-email',
            params: { phone }
          });
        }, 300);
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setActiveIndex(index - 1);
    }
  };

  const handleResend = () => {
    console.log('Resending code to', phone);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            {/* Header - Still Step 1 */}
            <SignupHeader 
              title="Sign up" 
              currentStep={1} 
              totalSteps={3} 
            />

            {/* Main Content */}
            <View style={styles.mainContent}>
              <Animated.View entering={FadeInDown.delay(200).duration(500)}>
                <Text style={[styles.title, { color: textColor }]}>
                  Confirm your number
                </Text>
                <Text style={[styles.subtitle, { color: subtextColor }]}>
                  Enter the code we sent to the number{'\n'}ending{' '}
                  <Text style={{ color: textColor, fontFamily: 'Montserrat_600SemiBold' }}>
                    {lastFourDigits}
                  </Text>
                  . If the code does not arrive,{'\n'}request it again
                </Text>
              </Animated.View>

              {/* OTP Input */}
              <Animated.View 
                entering={FadeInDown.delay(300).duration(500)}
                style={styles.otpContainer}
              >
                {otp.map((digit, index) => (
                  <View
                    key={index}
                    style={[
                      styles.otpBox,
                      { 
                        backgroundColor: inputBg,
                        borderColor: activeIndex === index ? activeBorder : 'transparent',
                        borderWidth: activeIndex === index ? 2 : 0,
                      }
                    ]}
                  >
                    <TextInput
                      ref={ref => { inputRefs.current[index] = ref; }}
                      style={[styles.otpInput, { color: textColor }]}
                      value={digit}
                      onChangeText={(value) => handleOtpChange(value, index)}
                      onKeyPress={(e) => handleKeyPress(e, index)}
                      onFocus={() => setActiveIndex(index)}
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus
                    />
                  </View>
                ))}
              </Animated.View>
            </View>

            {/* Request New Code */}
            <Animated.View 
              entering={FadeInDown.delay(400).duration(500)}
              style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}
            >
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={[styles.resendLink, { color: subtextColor }]}>
                  Request new code
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  mainContent: {
    flex: 1,
    paddingTop: 24,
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
    lineHeight: 24,
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  otpBox: {
    width: '23%',
    height: 56,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpInput: {
    fontSize: 28,
    fontFamily: 'Montserrat_400Regular',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  bottomContainer: {
    alignItems: 'center',
  },
  resendLink: {
    fontSize: 16,
    fontFamily: 'Montserrat_400Regular',
  },
});
