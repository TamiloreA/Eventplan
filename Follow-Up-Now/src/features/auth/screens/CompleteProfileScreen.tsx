import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { userApi } from '@/features/more/api/userApi';
import { toast } from '@/hooks/useToast';

export default function CompleteProfileScreen() {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Fetch existing profile data and pre-fill
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userApi.getProfile();
        if (response.success && response.data?.profile) {
          const { title, company: profileCompany } = response.data.profile;
          if (title) setJobTitle(title);
          if (profileCompany) setCompany(profileCompany);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const handleContinue = async () => {
    // Validate - require at least job title or company
    if (!jobTitle.trim() && !company.trim()) {
      toast.error('Please enter your job title or company');
      return;
    }

    setIsLoading(true);
    try {
      const result = await userApi.updateProfile({
        title: jobTitle.trim() || undefined,
        company: company.trim() || undefined,
      });

      if (!result.success) {
        console.log('Profile update failed:', result.message);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsLoading(false);
    }

    // Navigate to date of birth
    router.replace('/(auth)/date-of-birth');
  };

  const handleSkip = () => {
    router.replace('/(auth)/date-of-birth');
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1">
              {/* Header with Back Button */}
              <View className="px-3 pt-4">
                <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
                  <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
              </View>

              <ScrollView 
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* Progress Bar */}
                <View className="px-6 pt-4">
                  <View className="h-[7px] bg-gray-200 rounded-full flex-row">
                    <View className="h-[7px] bg-[#FFD710] rounded-full w-1/5" />
                  </View>
                </View>

                {/* Title Section */}
                <View className="px-6 pt-6 pb-4">
                  <Text className="text-[28px] font-bold text-black mb-2">
                    Complete your profile
                  </Text>
                  <Text className="text-gray-400 text-base">
                    Profile
                  </Text>
                </View>

                {/* Form Fields */}
                <View className="mt-6 px-6 flex-1">
                  {/* Job Title */}
                  <View className="mb-4">
                    <Text className="text-400 text-xs mb-2">Job Title</Text>
                    <TextInput
                      className="bg-gray-100 rounded-xl px-4 h-14 text-base text-black"
                      placeholder="Senior Sales Manager"
                      placeholderTextColor="#9CA3AF"
                      value={jobTitle}
                      onChangeText={setJobTitle}
                      editable={!isLoading}
                      style={{ textAlignVertical: 'center' }}
                    />
                  </View>

                  {/* Company */}
                  <View className="mb-4">
                    <Text className="text-gray-500 text-xs mb-2">Company</Text>
                    <TextInput
                      className="bg-gray-100 rounded-xl px-4 h-14 text-base text-black"
                      placeholder="Acme.Inc"
                      placeholderTextColor="#9CA3AF"
                      value={company}
                      onChangeText={setCompany}
                      editable={!isLoading}
                      style={{ textAlignVertical: 'center' }}
                    />
                  </View>

                  {/* LinkedIn */}
                  <View className="mb-4">
                    <Text className="text-gray-500 text-xs mb-2">LinkedIn</Text>
                    <TextInput
                      className="bg-gray-100 rounded-xl px-4 h-14 text-base text-black"
                      placeholder="linkedin.com/in/yourprofile"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                      value={linkedIn}
                      onChangeText={setLinkedIn}
                      editable={!isLoading}
                      style={{ textAlignVertical: 'center' }}
                    />
                  </View>
                </View>

                {/* Continue Button */}
                <View className="px-6 pb-8 items-center mt-auto">
                  <PrimaryButton 
                    title={isLoading ? "Saving..." : "Continue"}
                    onPress={handleContinue}
                    disabled={isLoading}
                  />
                  {isLoading && (
                    <ActivityIndicator color="#FBBF24" style={{ marginTop: 16 }} />
                  )}
                </View>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
