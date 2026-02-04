import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { userApi } from '@/features/more/api/userApi';
import { toast } from '@/hooks/useToast';

const INITIAL_CLIENTS = [
  'Founders & Business Owners', 'Recruiters',
  'Managers', 'Consultants & Advisors',
  'Sales', 'Head of Sales', 'PM',
  'Business Developer', 'Account Executive'
];

export default function IdealClientScreen() {
  const router = useRouter();
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch existing ideal clients and pre-fill
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userApi.getProfile();
        if (response.success && response.data?.profile?.idealClients) {
          setSelectedClients(response.data.profile.idealClients);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const toggleClient = (client: string) => {
    if (selectedClients.includes(client)) {
      setSelectedClients(selectedClients.filter(c => c !== client));
    } else {
      setSelectedClients([...selectedClients, client]);
    }
  };

  const handleContinue = async () => {
    // Validate - require at least one selection
    if (selectedClients.length === 0) {
      toast.error('Please select at least one ideal client');
      return;
    }

    setIsLoading(true);
    try {
      await userApi.updateProfile({ idealClients: selectedClients });
    } catch (error) {
      console.error('Error saving ideal clients:', error);
    } finally {
      setIsLoading(false);
    }
    
    router.push('/(auth)/upload-photo');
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
                    <View className="h-[7px] bg-[#FFD710] rounded-full w-3/5" />
                  </View>
                </View>

                {/* Title Section */}
                <View className="px-6 pt-6 pb-4">
                  <Text className="text-[28px] font-bold text-black mb-2">
                    Who is your ideal client?
                  </Text>
                  <Text className="text-gray-400 text-base leading-5">
                    Who are you trying to reach?
                  </Text>
                </View>

                {/* Search/Add Input */}
                <View className="px-6 mt-4">
                  <TextInput
                    className="bg-gray-100 rounded-xl px-4 h-10 text-base text-black mb-4"
                    placeholder="Enter client"
                    placeholderTextColor="#9CA3AF"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                </View>

                {/* Client Chips */}
                <View className="px-6 mt-2 flex-row flex-wrap gap-3">
                  {INITIAL_CLIENTS.map((client) => {
                    const isSelected = selectedClients.includes(client);
                    return (
                      <TouchableOpacity
                        key={client}
                        onPress={() => toggleClient(client)}
                        className={`px-4 py-3 rounded-[20px] flex-row items-center justify-center ${
                          isSelected ? 'bg-gray-100' : 'bg-gray-50'
                        }`}
                        style={!isSelected ? { backgroundColor: '#F9FAFB' } : {}}
                      >
                         {isSelected && (
                          <View className="w-5 h-5 bg-[#FFD710] rounded-full items-center justify-center mr-2">
                             <Check size={12} color="#000" strokeWidth={3} />
                          </View>
                        )}
                        <Text className={`text-base ${isSelected ? 'text-black font-medium' : 'text-gray-600'}`}>
                          {client}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Continue Button */}
                <View className="px-6 pb-8 items-center mt-auto pt-10">
                  <PrimaryButton 
                    title="Continue"
                    onPress={handleContinue}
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
