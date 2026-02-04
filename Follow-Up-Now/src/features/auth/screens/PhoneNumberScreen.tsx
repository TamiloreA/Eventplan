import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { PhoneInput } from '@/components/ui/form';
import { CountryPicker } from '@/components/ui/modals';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

export default function PhoneNumberScreen() {
  const router = useRouter();
  const { registrationData, register, isLoading, error, clearError } = useAuthStore();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [countryFlag, setCountryFlag] = useState('🇺🇸');
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const handleSendCode = async () => {
    // Validate phone number
    if (!phoneNumber.trim() || phoneNumber.length < 7) {
      toast.error('Please enter a valid phone number');
      return;
    }

    // Format full phone number
    const fullPhoneNumber = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;

    // Check if we have registration data (coming from create account flow)
    if (registrationData?.firstName && registrationData?.lastName && registrationData?.email) {
      // Call register API
      const result = await register({
        firstName: registrationData.firstName,
        lastName: registrationData.lastName,
        email: registrationData.email,
        phoneNumber: fullPhoneNumber,
      });

      if (result.success) {
        toast.success('Verification code sent!');
        // Navigate to OTP verification screen
        router.push({
          pathname: '/(auth)/verify-otp',
          params: { phoneNumber: fullPhoneNumber, countryCode }
        });
      } else {
        toast.error(result.message || 'Failed to send verification code');
      }
    } else {
      // No registration data - should not happen in normal flow
      toast.error('Please start from the create account screen');
      router.replace('/(auth)/create-account');
    }
  };

  const handleBack = () => {
    clearError();
    router.back();
  };

  const handleCountrySelect = () => {
    setShowCountryPicker(true);
  };

  const handleCountrySelected = (country: { name: string; code: string; flag: string }) => {
    setCountryCode(country.code);
    setCountryFlag(country.flag);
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
          <View className="px-6 pt-6 pb-8">
            <Text className="text-[28px] font-bold text-black mb-2">
              Enter Phone Number
            </Text>
            <Text className="text-gray-500 text-base mb-5">
              We'll send a verification code to your phone
            </Text>
          </View>

          {/* Phone Input */}
          <View className="px-6">
            <PhoneInput
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              countryCode={countryCode}
              onCountrySelect={handleCountrySelect}
              label="Work Phone"
              countryFlag={countryFlag}
            />
          </View>

          {/* Send Button */}
          <View className="px-6 mt-8 items-center">
            <PrimaryButton 
              title={isLoading ? "Sending..." : "Send Verification Code"}
              onPress={handleSendCode}
              disabled={isLoading}
            />
            {isLoading && (
              <ActivityIndicator color="#FFD710" style={{ marginTop: 16 }} />
            )}
          </View>

        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Country Picker Drawer */}
      <CountryPicker
        visible={showCountryPicker}
        onClose={() => setShowCountryPicker(false)}
        onSelect={handleCountrySelected}
      />
    </View>
  );
}
