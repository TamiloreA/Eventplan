import React from 'react';
import { TouchableOpacity, Text, View, TouchableOpacityProps } from 'react-native';

interface LinkButtonProps extends TouchableOpacityProps {
  prefix?: string;
  linkText: string;
  onPress: () => void;
}

export function LinkButton({ prefix, linkText, onPress, ...props }: LinkButtonProps) {
  return (
    <View className="flex-row justify-center">
      {prefix && <Text className="text-gray-500 text-[14px]">{prefix}</Text>}
      <TouchableOpacity onPress={onPress} {...props}>
        <Text className="text-[#FFD710] text-[14px] font-medium">{linkText}</Text>
      </TouchableOpacity>
    </View>
  );
}
