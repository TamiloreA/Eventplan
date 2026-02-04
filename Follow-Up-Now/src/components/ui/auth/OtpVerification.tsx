import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  StyleSheet
} from 'react-native';
import { Stack, router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '../buttons/PrimaryButton';

const OTP_LENGTH = 6;

export interface OtpVerificationProps {
  /** Title displayed at the top */
  title: string;
  /** Subtitle/description text */
  subtitle: string;
  /** Text for the submit button */
  buttonText: string;
  /** Initial countdown timer in seconds */
  initialTimer?: number;
  /** Callback when OTP is verified */
  onVerify: (otp: string) => void;
  /** Callback when resend is pressed */
  onResend?: () => void;
  /** Whether to show back button */
  showBackButton?: boolean;
  /** Custom back navigation handler */
  onBack?: () => void;
}

export function OtpVerification({
  title,
  subtitle,
  buttonText,
  initialTimer = 38,
  onVerify,
  onResend,
  showBackButton = true,
  onBack,
}: OtpVerificationProps) {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(initialTimer);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    
    // Handle paste - if value is longer than 1 character
    if (value.length > 1) {
      const pastedChars = value.slice(0, OTP_LENGTH).split('');
      pastedChars.forEach((char, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = char;
        }
      });
      setOtp(newOtp);
      // Focus on last filled input or last input
      const lastIndex = Math.min(index + pastedChars.length - 1, OTP_LENGTH - 1);
      inputRefs.current[lastIndex]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = () => {
    if (timer === 0) {
      // Reset timer
      setTimer(initialTimer);
      setOtp(Array(OTP_LENGTH).fill(''));
      // Call resend callback
      onResend?.();
    }
  };

  const handleVerify = () => {
    const otpCode = otp.join('');
    if (otpCode.length === OTP_LENGTH) {
      onVerify(otpCode);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        {showBackButton && (
          <View className="px-5 py-2">
            <TouchableOpacity onPress={handleBack}>
              <ArrowLeft size={24} color="#000" />
            </TouchableOpacity>
          </View>
        )}

        {/* Content */}
        <View className="flex-1 px-6 pt-8">
          {/* Title */}
          <Text className="text-[28px] font-bold text-black mb-2">
            {title}
          </Text>
          <Text className="text-base text-gray-500 mb-10">
            {subtitle}
          </Text>

          {/* OTP Input Boxes */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputRefs.current[index] = ref; }}
                style={[
                  styles.otpInput,
                  digit ? styles.otpInputFilled : {},
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* Timer and Resend */}
          <View className="flex-row justify-between items-center mb-10">
            <Text className="text-gray-900 font-medium">{timer > 0 ? timer : ''}</Text>
            <TouchableOpacity onPress={handleResendCode} disabled={timer > 0}>
              <Text className={`font-medium ${timer > 0 ? 'text-gray-400' : 'text-[#FFD710]'}`}>
                Resend code
              </Text>
            </TouchableOpacity>
          </View>

          {/* Verify Button */}
          <View className="items-center">
            <PrimaryButton 
              title={buttonText} 
              onPress={handleVerify}
              disabled={!isOtpComplete}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  otpInput: {
    flex: 1,
    height: 56,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  otpInputFilled: {
    backgroundColor: '#F0F0F0',
  },
});
