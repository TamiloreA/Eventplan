import React, { useState, useRef, useEffect } from 'react';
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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import { userApi } from '@/features/more/api/userApi';
import { toast } from '@/hooks/useToast';

export default function DateOfBirthScreen() {
  const router = useRouter();
  const [day, setDay] = useState(['', '']);
  const [month, setMonth] = useState(['', '']);
  const [year, setYear] = useState(['', '']);
  const [isLoading, setIsLoading] = useState(false);
  
  // Refs for inputs
  const d1Ref = useRef<TextInput>(null);
  const d2Ref = useRef<TextInput>(null);
  const m1Ref = useRef<TextInput>(null);
  const m2Ref = useRef<TextInput>(null);
  const y1Ref = useRef<TextInput>(null);
  const y2Ref = useRef<TextInput>(null);

  // Fetch existing DOB and pre-fill
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userApi.getProfile();
        if (response.success && response.data?.profile?.dateOfBirth) {
          // DOB format: DD-MM-YY
          const parts = response.data.profile.dateOfBirth.split('-');
          if (parts.length === 3) {
            const [dd, mm, yy] = parts;
            if (dd.length >= 2) setDay([dd[0], dd[1]]);
            if (mm.length >= 2) setMonth([mm[0], mm[1]]);
            if (yy.length >= 2) setYear([yy[0], yy[1]]);
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleContinue = async () => {
    const dayStr = day.join('');
    const monthStr = month.join('');
    const yearStr = year.join('');
    
    // Validate - require complete date
    if (dayStr.length !== 2 || monthStr.length !== 2 || yearStr.length !== 2) {
      toast.error('Please enter your complete date of birth');
      return;
    }

    const dateString = `${dayStr}-${monthStr}-${yearStr}`;
    
    setIsLoading(true);
    try {
      await userApi.updateProfile({ dateOfBirth: dateString });
    } catch (error) {
      console.error('Error saving DOB:', error);
    } finally {
      setIsLoading(false);
    }
    
    router.push('/(auth)/hobbies');
  };

  const handleTextChange = (text: string, index: number, type: 'd' | 'm' | 'y', nextRef?: React.RefObject<TextInput | null>) => {
    // Only allow numbers
    if (!/^\d*$/.test(text)) return;

    if (type === 'd') {
      const newDay = [...day];
      newDay[index] = text;
      setDay(newDay);
    } else if (type === 'm') {
      const newMonth = [...month];
      newMonth[index] = text;
      setMonth(newMonth);
    } else if (type === 'y') {
      const newYear = [...year];
      newYear[index] = text;
      setYear(newYear);
    }

    // Auto-focus next field
    if (text.length === 1 && nextRef?.current) {
      nextRef.current.focus();
    }
  };

  const handleKeyPress = (e: any, index: number, type: 'd' | 'm' | 'y', prevRef?: React.RefObject<TextInput | null>) => {
    if (e.nativeEvent.key === 'Backspace') {
      // If current field is empty, move back and delete
      const isEmpty = type === 'd' ? !day[index] : type === 'm' ? !month[index] : !year[index];
      
      if (isEmpty && prevRef?.current) {
        prevRef.current.focus();
        // We don't manually delete the prev field here, the user will delete naturally
      }
    }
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

              {/* Progress Bar */}
              <View className="px-6 pt-4">
                <View className="h-[7px] bg-gray-200 rounded-full flex-row">
                  {/* Assuming this is step 2 or similar, keep same progress or increase slightly? 
                      CompleteProfile was 1/4 (25%). Let's make this 2/4 (50%)? 
                      Design image showed yellow bar but length wasn't clear. Keeping consistent with previous flow but advancing it. */}
                  <View className="h-[7px] bg-[#FFD710] rounded-full w-2/5" />
                </View>
              </View>

              {/* Title Section */}
              <View className="px-6 pt-6 pb-4">
                <Text className="text-[28px] font-bold text-black mb-2">
                  Your date of birth
                </Text>
                <Text className="text-gray-400 text-base leading-5">
                  Used to verify your identity and keep your account secure
                </Text>
              </View>

              {/* Input Fields */}
              <View className="mt-8 px-6 flex-row items-center justify-between">
                {/* Day */}
                <View className="flex-row gap-2">
                  <TextInput
                    ref={d1Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="D"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={day[0]}
                    onChangeText={(text) => handleTextChange(text, 0, 'd', d2Ref)}
                    returnKeyType="next"
                  />
                  <TextInput
                    ref={d2Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="D"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={day[1]}
                    onChangeText={(text) => handleTextChange(text, 1, 'd', m1Ref)}
                    onKeyPress={(e) => handleKeyPress(e, 1, 'd', d1Ref)}
                    returnKeyType="next"
                  />
                </View>

                <Text className="text-gray-300 text-xl">-</Text>

                {/* Month */}
                <View className="flex-row gap-2">
                  <TextInput
                    ref={m1Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="M"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={month[0]}
                    onChangeText={(text) => handleTextChange(text, 0, 'm', m2Ref)}
                    onKeyPress={(e) => handleKeyPress(e, 0, 'm', d2Ref)}
                    returnKeyType="next"
                  />
                  <TextInput
                    ref={m2Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="M"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={month[1]}
                    onChangeText={(text) => handleTextChange(text, 1, 'm', y1Ref)}
                    onKeyPress={(e) => handleKeyPress(e, 1, 'm', m1Ref)}
                    returnKeyType="next"
                  />
                </View>

                <Text className="text-gray-300 text-xl">-</Text>

                {/* Year */}
                <View className="flex-row gap-2">
                  <TextInput
                    ref={y1Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="Y"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={year[0]}
                    onChangeText={(text) => handleTextChange(text, 0, 'y', y2Ref)}
                    onKeyPress={(e) => handleKeyPress(e, 0, 'y', m2Ref)}
                    returnKeyType="next"
                  />
                  <TextInput
                    ref={y2Ref}
                    className="w-12 h-14 bg-gray-100 rounded-xl text-center text-xl font-medium"
                    placeholder="Y"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={year[1]}
                    onChangeText={(text) => handleTextChange(text, 1, 'y')} // Last one
                    onKeyPress={(e) => handleKeyPress(e, 1, 'y', y1Ref)}
                    returnKeyType="done"
                  />
                </View>
              </View>

              {/* Continue Button */}
              <View className="px-6 pb-8 items-center mt-auto">
                <PrimaryButton 
                  title="Continue"
                  onPress={handleContinue}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
