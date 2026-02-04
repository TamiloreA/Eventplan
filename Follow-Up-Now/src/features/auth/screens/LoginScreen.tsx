import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, KeyboardAvoidingView, Platform, ActivityIndicator, Image } from 'react-native';
import { Stack, router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PhoneInput } from '../../../components/ui/form/PhoneInput';
import { CountryPicker } from '../../../components/ui/modals/CountryPicker';
import { PrimaryButton } from '../../../components/ui/buttons/PrimaryButton';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [countryFlag, setCountryFlag] = useState('🇺🇸');
  const [isCountryPickerVisible, setCountryPickerVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { requestLoginOTP, setPendingPhoneNumber } = useAuthStore();

  // Decorative grid items (placeholders for the image grid in design)
  const GridItem = ({ style }: { style?: object }) => (
    <View 
      style={[
        { 
          backgroundColor: '#F0F0F0',
          borderRadius: 24,
          flex: 1,
        },
        style
      ]} 
    />
  );

  const handleContinue = async () => {
    if (!phoneNumber.trim()) {
      toast.error('Please enter your phone number');
      return;
    }

    const fullPhoneNumber = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;
    setIsLoading(true);

    try {
      const result = await requestLoginOTP(fullPhoneNumber);
      
      if (result.success) {
        setPendingPhoneNumber(fullPhoneNumber);
        router.push('/login-otp');
      } else {
        toast.error(result.message || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="px-5 py-2">
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1" 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
        >
        <View className="flex-1">
          {/* Hero Grid Section */}
          <View style={{ paddingHorizontal: 20, marginTop: 8, marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', gap: 8, height: 300 }}>
              {/* Left Column */}
              <View style={{ flex: 1, gap: 8, }}>
                <Image 
                  source={require('../../../../assets/images/login-meeting.jpg')} 
                  style={{ height: 152, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
                <Image 
                  source={require('../../../../assets/images/login-woman.jpg')} 
                  style={{ height: 152, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
              </View>
              
              {/* Middle Column - Starts highest */}
              <View style={{ flex: 1, gap: 8 }}>
                <Image 
                  source={require('../../../../assets/images/login-event.jpg')} 
                  style={{ height: 209, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
                <Image 
                  source={require('../../../../assets/images/login-conversation.jpg')} 
                  style={{ height: 97.5, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
              </View>
              
              {/* Right Column */}
              <View style={{ flex: 1, gap: 8}}>
                <Image 
                  source={require('../../../../assets/images/login-audience.jpg')} 
                  style={{ height: 117.44317626953125, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
                <Image 
                  source={require('../../../../assets/images/login-phone.jpg')} 
                  style={{ height: 188.35226440429688, borderRadius: 24, width: '100%' }}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>

          {/* Content Section */}
          <View className="px-6 flex-1 justify-end pb-8">
            <View>
              <Text className="text-[32px] font-bold text-black mb-2">
                Welcome Back
              </Text>
              <Text className="text-base text-gray-500 mb-6">
                Sign in to continue your follow-ups
              </Text>

              <View className="mb-3">
                <PhoneInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  countryCode={countryCode}
                  countryFlag={countryFlag}
                  onCountrySelect={() => setCountryPickerVisible(true)}
                  label="Work Phone"
                />
              </View>

              <View className="flex-row justify-between items-center mb-8">
                <Text className="text-gray-900">Can't access your phone number?</Text>
                <TouchableOpacity onPress={() => router.push('/login-email')}>
                  <Text className="text-[#FFD710] font-medium">Try work email</Text>
                </TouchableOpacity>
              </View>

              <View className="items-center mb-8">
                <PrimaryButton 
                  title={isLoading ? "Sending..." : "Continue"} 
                  onPress={handleContinue}
                  disabled={isLoading}
                />
              </View>

              <View className="flex-row justify-center items-center">
                <Text className="text-gray-900 mr-1">New here?</Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/create-account')}>
                  <Text className="text-[#FFD710] font-medium">Create an account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      <CountryPicker
        visible={isCountryPickerVisible}
        onClose={() => setCountryPickerVisible(false)}
        onSelect={(country) => {
          setCountryCode(country.code);
          setCountryFlag(country.flag);
        }}
      />
    </SafeAreaView>
  );
}
