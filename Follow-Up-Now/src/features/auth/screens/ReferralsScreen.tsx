import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { userApi } from '@/features/more/api/userApi';
import { toast } from '@/hooks/useToast';

export default function ReferralsScreen() {
  const router = useRouter();
  const [isOpenToReferrals, setIsOpenToReferrals] = useState<boolean | null>(null);
  const [referralDescription, setReferralDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch existing referral data and pre-fill
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userApi.getProfile();
        if (response.success && response.data?.profile) {
          const { openToReferrals, referralNotes } = response.data.profile;
          if (openToReferrals !== undefined && openToReferrals !== null) {
            setIsOpenToReferrals(openToReferrals);
          }
          if (referralNotes) setReferralDescription(referralNotes);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleContinue = async () => {
    // Validate - require selection
    if (isOpenToReferrals === null) {
      toast.error('Please select Yes or No');
      return;
    }

    setIsLoading(true);
    try {
      await userApi.updateProfile({
        openToReferrals: isOpenToReferrals,
        referralNotes: referralDescription || undefined,
      });
    } catch (error) {
      console.error('Error saving referral data:', error);
    } finally {
      setIsLoading(false);
    }
    
    router.push('/(auth)/ideal-client');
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
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Progress Bar */}
                <View className="px-6 pt-4">
                  <View className="h-[7px] bg-gray-200 rounded-full flex-row">
                    {/* Step 4, moving bar further */}
                    <View className="h-[7px] bg-[#FFD710] rounded-full w-4/5" />
                  </View>
                </View>

                {/* Title Section */}
                <View className="px-6 pt-6 pb-4">
                  <Text className="text-[28px] font-bold text-black mb-2">
                    Are you open to more referrals?
                  </Text>
                  <Text className="text-gray-400 text-base leading-5">
                    This helps us signal the right opportunities at the right time.
                  </Text>
                </View>

                {/* Selection Buttons */}
                <View className="px-6 mt-6 flex-row gap-4">
                  <TouchableOpacity
                    onPress={() => setIsOpenToReferrals(true)}
                    className={`px-6 py-3 rounded-[20px] flex-row items-center justify-center ${
                      isOpenToReferrals === true ? 'bg-gray-100' : 'bg-gray-50'
                    }`}
                  >
                    {isOpenToReferrals === true && (
                      <View className="w-5 h-5 bg-[#FFD710] rounded-full items-center justify-center mr-2">
                        <Check size={12} color="#000" strokeWidth={3} />
                      </View>
                    )}
                    <Text className={`text-base ${isOpenToReferrals === true ? 'text-black font-medium' : 'text-gray-600'}`}>
                      Yes
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setIsOpenToReferrals(false)}
                    className={`px-6 py-3 rounded-[20px] flex-row items-center justify-center ${
                      isOpenToReferrals === false ? 'bg-gray-100' : 'bg-gray-50'
                    }`}
                  >
                    {isOpenToReferrals === false && (
                      <View className="w-5 h-5 bg-[#FFD710] rounded-full items-center justify-center mr-2">
                        <Check size={12} color="#000" strokeWidth={3} />
                      </View>
                    )}
                    <Text className={`text-base ${isOpenToReferrals === false ? 'text-black font-medium' : 'text-gray-600'}`}>
                      No
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Conditional Input Section */}
                {isOpenToReferrals === true && (
                  <View className="px-6 mt-8">
                    <Text className="text-[28px] font-bold text-black mb-7">
                      Who are good referral to give & receive business?
                    </Text>
                    <TextInput
                      className="bg-gray-50 rounded-xl px-4 py-4 text-base text-black min-h-[232px]"
                      placeholder="Describe them"
                      placeholderTextColor="#9CA3AF"
                      multiline
                      textAlignVertical="top"
                      value={referralDescription}
                      onChangeText={setReferralDescription}
                    />
                  </View>
                )}

                {/* Continue Button */}
                <View className="px-6 pb-8 items-center mt-auto pt-10">
                  <PrimaryButton 
                    title="Continue"
                    onPress={handleContinue}
                    disabled={isOpenToReferrals === null}
                  />
                </View>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
