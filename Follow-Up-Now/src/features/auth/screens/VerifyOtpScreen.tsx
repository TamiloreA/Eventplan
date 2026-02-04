import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

const OTP_LENGTH = 6;

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phoneNumber?: string; countryCode?: string }>();
  const { verifyOTP, resendOTP, isLoading, pendingPhoneNumber, clearError } = useAuthStore();
  
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const phoneNumber = params.phoneNumber || pendingPhoneNumber || '';
  const countryCode = params.countryCode || '+1';

  // Format phone for display
  const displayPhone = phoneNumber.replace(countryCode, '');

  // Countdown timer
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all digits entered
    if (value && index === OTP_LENGTH - 1) {
      const fullOtp = newOtp.join('');
      if (fullOtp.length === OTP_LENGTH) {
        handleVerify(fullOtp);
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Handle backspace - move to previous input
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    
    if (code.length !== OTP_LENGTH) {
      toast.error('Please enter the complete verification code');
      return;
    }

    if (!phoneNumber) {
      toast.error('Phone number not found. Please go back and try again.');
      return;
    }

    const result = await verifyOTP(phoneNumber, code);

    if (result.success) {
      toast.success('Welcome! You are now signed in.');
      // Navigate to home page
      router.replace('/(tabs)/home');
    } else {
      toast.error(result.message || 'Invalid verification code');
      // Clear OTP inputs
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend || !phoneNumber) return;

    setIsResending(true);
    const result = await resendOTP(phoneNumber);
    setIsResending(false);

    if (result.success) {
      setTimer(60);
      setCanResend(false);
      toast.success('Verification code resent');
    } else {
      toast.error(result.message || 'Failed to resend code');
    }
  };

  const handleBack = () => {
    clearError();
    router.back();
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          {/* Header with Back Button */}
          <View className="px-3 pt-4">
            <TouchableOpacity onPress={handleBack} className="w-10 h-10 items-center justify-center">
              <ArrowLeft size={24} color="#000" />
            </TouchableOpacity>
          </View>

          {/* Title Section */}
          <View className="px-6 pt-6 pb-6 mb-4">
            <Text className="text-[28px] font-bold text-black mb-2">
              Verify your number
            </Text>
            <Text className="text-gray-500 text-base">
              Code sent to {countryCode} {displayPhone}
            </Text>
          </View>

          {/* OTP Input Boxes */}
          <View className="px-6">
            <View className="flex-row justify-between mb-3" style={{ gap: 5 }}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { inputRefs.current[index] = ref; }}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value.slice(-1), index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  editable={!isLoading}
                  className="flex-1 h-[54px] bg-gray-100 rounded-xl text-center text-xl text-black font-semibold"
                  style={{ fontSize: 20, maxWidth: 60 }}
                />
              ))}
            </View>

            {/* Timer and Resend */}
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-gray-500 text-sm">
                {timer > 0 ? `${timer}s` : ''}
              </Text>
              <TouchableOpacity onPress={handleResend} disabled={!canResend || isResending}>
                {isResending ? (
                  <ActivityIndicator size="small" color="#FFD710" />
                ) : (
                  <Text className={`text-[12px] font-[400] ${canResend ? 'text-[#FFD710]' : 'text-gray-400'}`}>
                    Resend code
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Verify Button */}
          <View className="px-6 items-center">
            <PrimaryButton 
              title={isLoading ? "Verifying..." : "Verify & Sign in"}
              onPress={() => handleVerify()} 
              disabled={isLoading || otp.join('').length !== OTP_LENGTH}
            />
            {isLoading && (
              <ActivityIndicator color="#FFD710" style={{ marginTop: 16 }} />
            )}
          </View>

        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
