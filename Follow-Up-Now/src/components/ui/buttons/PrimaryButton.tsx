import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps } from 'react-native';

interface PrimaryButtonProps extends TouchableOpacityProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}

export function PrimaryButton({ title, onPress, disabled, className, ...props }: PrimaryButtonProps) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      disabled={disabled}
      className={`bg-[#FFD710] w-[90%] max-w-[326px] py-4 justify-center rounded-2xl items-center ${disabled ? 'opacity-50' : 'active:opacity-90'} ${className || ''}`}
      {...props}
    >
      <Text className="text-black text-lg font-bold">{title}</Text>
    </TouchableOpacity>
  );
}
