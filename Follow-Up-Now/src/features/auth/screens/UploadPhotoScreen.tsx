import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView, 
  Image,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons';
import * as ImagePicker from 'expo-image-picker';
import CameraUploadIcon from '@/components/ui/icons/CameraUploadIcon';
import { PhotoUploadDrawer } from '@/components/ui/modals/PhotoUploadDrawer';

export default function UploadPhotoScreen() {
  const router = useRouter();
  const [image, setImage] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    // Close modal first
    setIsModalVisible(false);
    
    // Wait for the modal to fully close (animation ensures it's gone)
    // Increased delay to ensure no conflict with iOS UI presentation
    setTimeout(async () => {
      try {
        let result;
        if (useCamera) {
          const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
          if (!permissionResult.granted) {
            Alert.alert("Permission Required", "Permission to access camera is required!");
            return;
          }
          result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
          });
        } else {
          const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permissionResult.granted) {
            Alert.alert("Permission Required", "Permission to access photos is required!");
            return;
          }
          
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
          });
        }

        if (!result.canceled) {
          setImage(result.assets[0].uri);
        }
      } catch (error) {
        console.error("Error picking image:", error);
        Alert.alert("Error", "Failed to open camera or gallery. Please try again.");
      }
    }, 1000); // 1 second delay to be safe
  };

  const handleContinue = () => {
    // Navigate to next screen (create follow-up template)
    router.push('/(auth)/create-follow-up');
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1">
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
              <View className="h-[7px] bg-[#FFD710] rounded-full w-4/5" />
            </View>
          </View>

          {/* Title Section */}
          <View className="px-6 pt-6 pb-4">
            <Text className="text-[28px] font-bold text-black mb-2">
              Upload your photo
            </Text>
            <Text className="text-gray-400 text-base leading-5">
              Shown on your profile and shared connections.
            </Text>
          </View>

          {/* Upload Area */}
          <View className="flex-1 items-center justify-center -mt-32">
            <TouchableOpacity 
              onPress={() => setIsModalVisible(true)}
              className="w-40 h-40 rounded-full items-center justify-center overflow-hidden"
              style={{ backgroundColor: image ? '#F3F4F6' : '#FFD710' }}
            >
              {image ? (
                <>
                  <Image 
                    source={{ uri: image }} 
                    className="w-full h-full opacity-60"
                  />
                  <View className="absolute inset-0 items-center justify-center">
                    <CameraUploadIcon />
                  </View>
                </>
              ) : (
                <View className="items-center justify-center relative">
                   <View className="w-40 h-40 bg-[#FFD710] items-center justify-center">
                      <View className="w-40 h-40 rounded-full bg-[#FFD710] items-center justify-center border-4 border-white overflow-hidden">
                           <CameraUploadIcon />
                      </View>
                   </View>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          {image && (
            <View className="px-6 pb-8 items-center mt-auto">
              <PrimaryButton 
                title="Continue"
                onPress={handleContinue}
              />
            </View>
          )}

          <PhotoUploadDrawer
            visible={isModalVisible}
            onClose={() => setIsModalVisible(false)}
            onUploadFromPhotos={() => pickImage(false)}
            onCamera={() => pickImage(true)}
          />

        </View>
      </SafeAreaView>
    </View>
  );
}
