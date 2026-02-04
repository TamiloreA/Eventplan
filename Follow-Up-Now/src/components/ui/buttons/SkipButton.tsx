import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps } from 'react-native';

interface SkipButtonProps extends TouchableOpacityProps {
  onPress: () => void;
}

export function SkipButton({ onPress, ...props }: SkipButtonProps) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      className="bg-[#F1F1F17D] px-6 py-3 rounded-full w-[78px]"
      {...props}
    >
      <Text className="text-black font-medium text-sm">Skip</Text>
    </TouchableOpacity>
  );
}
