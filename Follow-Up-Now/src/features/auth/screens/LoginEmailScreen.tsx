import React, { useState } from 'react';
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
import { PrimaryButton } from '../../../components/ui/buttons/PrimaryButton';

export default function LoginEmailScreen() {
  const [email, setEmail] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleContinue = () => {
    if (email.trim()) {
      // TODO: Send verification link to email
      console.log('Sending verification link to:', email);
      // Navigate to email verification screen
      router.push('/email-verify');
    }
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ headerShown: false }} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="px-5 py-2">
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-6 pt-8">
          {/* Title */}
          <Text className="text-[28px] font-bold text-black mb-2">
            Sign in with your work email
          </Text>
          <Text className="text-base text-gray-500 mb-10">
            We'll send a secure verification link to the email connected to your account.
          </Text>

          {/* Email Input */}
          <View className="mb-8">
            <Text className="text-gray-600 text-sm mb-3">Work Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Anthonyhawkins@gmail.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              style={[
                styles.input,
                isFocused && styles.inputFocused,
              ]}
            />
          </View>

          {/* Continue Button */}
          <View className="items-center">
            <PrimaryButton 
              title="Continue" 
              onPress={handleContinue}
              disabled={!isValidEmail(email)}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#000',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: '#A855F7',
  },
});
