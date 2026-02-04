import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ActivityIndicator } from 'react-native';
import { Stack, router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { userApi } from '@/features/more/api/userApi';
import { toast } from '@/hooks/useToast';

export default function CreateFollowUpTemplateScreen() {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!message.trim()) {
      toast.error('Please enter a follow-up message');
      return;
    }

    setIsLoading(true);
    try {
      const result = await userApi.updateFollowUpTemplate(message.trim());
      
      if (result.success) {
        toast.success('Follow-up template saved!');
        // Navigate back to Profile screen where the user entered from
        router.replace('/(tabs)/more/profile' as any);
      } else {
        toast.error(result.message || 'Failed to save template');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    // Navigate back to Profile screen where the user entered from
    router.replace('/(tabs)/more/profile' as any);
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
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 px-6 pt-4">
            {/* Progress Bar */}
            <View className="pb-6">
              <View className="h-[7px] bg-gray-200 rounded-full flex-row">
                <View className="h-[7px] bg-[#FFD710] rounded-full w-full" />
              </View>
            </View>

            <Text className="text-[28px] font-bold text-black mb-3 leading-tight">
              Create your follow-up template
            </Text>
            
            <Text className="text-base text-gray-500 mb-8 leading-6">
              Draft the message you'd like to use—AI will personalize and send it at the right time.
            </Text>

            <View className="flex-1 bg-[#F9FAFB] rounded-2xl p-4 mb-4 h-[122px]">
              <TextInput
                className="flex-1 text-base text-black"
                placeholder="Type your follow-up message here..."
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
                editable={!isLoading}
              />
            </View>

            <View className="pb-4 items-center w-full">
              <PrimaryButton 
                title={isLoading ? "Saving..." : "Save & Continue to dashboard"}
                onPress={handleSave}
                className="w-full max-w-none"
                disabled={isLoading}
              />
              <TouchableOpacity onPress={handleSkip} className="mt-4 py-2" disabled={isLoading}>
                <Text className="text-gray-500 text-base">Skip for now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
