import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton, LinkButton } from '@/components/ui/buttons';
import { useAuthStore } from '@/store/authStore';

export default function CreateAccountScreen() {
  const router = useRouter();
  const { setRegistrationData } = useAuthStore();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleContinue = () => {
    // Validate fields
    if (!firstName.trim()) {
      Alert.alert('Error', 'Please enter your first name');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Error', 'Please enter your last name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    // Store registration data
    setRegistrationData({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim().toLowerCase() });
    
    // Navigate to phone number screen
    router.push('/(auth)/phone-number');
  };

  const handleLogin = () => {
    router.push('/login');
  };

  const handleBack = () => {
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
          <ScrollView 
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header with Back Button */}
            <View className="px-3 pt-4">
              <TouchableOpacity onPress={handleBack} className="w-10 h-10 items-center justify-center">
                <ArrowLeft size={24} color="#000" />
              </TouchableOpacity>
            </View>

            {/* Title Section */}
            <View className="px-6 pt-6 pb-8">
              <Text className="text-[32px] font-bold text-black mb-2">
                Create your account
              </Text>
              <Text className="text-gray-500 text-base">
                Quick setup to get you started in seconds
              </Text>
            </View>

            {/* Form Fields */}
            <View className="px-6 space-y-6">
              {/* First Name */}
              <View>
                <Text className="text-gray-600 text-[12px] mb-2">First Name</Text>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  onFocus={() => setFocusedField('firstName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Anthony"
                  placeholderTextColor="#9CA3AF"
                  className={`bg-gray-50 px-4 py-4 rounded-xl text-black text-base border-2 ${
                    focusedField === 'firstName' ? 'border-[#FFD710]' : 'border-transparent'
                  }`}
                  autoCapitalize="words"
                />
              </View>

              {/* Last Name */}
              <View>
                <Text className="text-gray-600 text-[12px] mb-2">Last Name</Text>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  onFocus={() => setFocusedField('lastName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Hawki"
                  placeholderTextColor="#9CA3AF"
                  className={`bg-gray-50 px-4 py-4 rounded-xl text-black text-base border-2 ${
                    focusedField === 'lastName' ? 'border-[#FFD710]' : 'border-transparent'
                  }`}
                  autoCapitalize="words"
                />
              </View>

              {/* Work Email */}
              <View>
                <Text className="text-gray-600 text-[12px] mb-2">Work Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Anthonyhawkins@gmail.com"
                  placeholderTextColor="#9CA3AF"
                  className={`bg-gray-50 px-4 py-4 rounded-xl text-black text-base border-2 ${
                    focusedField === 'email' ? 'border-[#FFD710]' : 'border-transparent'
                  }`}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
                <Text className="text-gray-400 text-xs mt-2">
                  This email is used for sending follow-ups from your own inbox.
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Footer - Fixed at bottom */}
          <View className="px-6 pb-6 items-center">
            {/* Continue Button */}
            <PrimaryButton title="Continue" onPress={handleContinue} className="mb-4" />

            {/* Login Link */}
            <View className="mt-3">
              <LinkButton prefix="Already have an account? " linkText="Login" onPress={handleLogin} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
