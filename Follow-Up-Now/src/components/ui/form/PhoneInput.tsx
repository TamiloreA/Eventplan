import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, TextInputProps } from 'react-native';
import { ChevronDown } from 'lucide-react-native';

interface PhoneInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (value: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  onCountrySelect?: () => void;
  label?: string;
  countryFlag?: string;
}

export function PhoneInput({
  value,
  onChangeText,
  countryCode = '+1',
  onCountryCodeChange,
  onCountrySelect,
  label = 'Work Phone',
  countryFlag = '🇺🇸',
  placeholder = '01 22 287 455',
  ...props
}: PhoneInputProps) {
  return (
    <View>
      {label && <Text className="text-gray-600 text-sm mb-3">{label}</Text>}
      
      <View className="flex-row items-center bg-[#F5F5F5] rounded-xl overflow-hidden h-[56px]">
        {/* Country Code Selector */}
        <TouchableOpacity 
          onPress={onCountrySelect}
          className="flex-row items-center justify-center h-full pl-4 pr-3 border-r border-gray-200"
        >
          <Text className="text-xl mr-2">{countryFlag}</Text>
          <Text className="text-gray-900 text-base font-medium">{countryCode}</Text>
          <ChevronDown size={16} color="#666" style={{ marginLeft: 4 }} />
        </TouchableOpacity>

        {/* Phone Number Input */}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          className="flex-1 px-4 py-4 text-black text-base"
          keyboardType="phone-pad"
          autoComplete="tel"
          {...props}
        />
      </View>
    </View>
  );
}
