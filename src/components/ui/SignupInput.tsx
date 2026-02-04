import React from 'react';
import { StyleSheet, TextInput, TextInputProps, useColorScheme, View, ViewStyle } from 'react-native';

interface SignupInputProps extends TextInputProps {
  containerStyle?: ViewStyle;
}

export function SignupInput({ 
  containerStyle,
  style,
  placeholderTextColor,
  ...props 
}: SignupInputProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const bgColor = isDark ? 'rgba(30,41,59,0.8)' : '#F1F5F9';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const placeholderColor = placeholderTextColor || (isDark ? '#94A3B8' : '#64748B');

  return (
    <View style={[styles.container, { backgroundColor: bgColor }, containerStyle]}>
      <TextInput 
        style={[styles.input, { color: textColor }, style]}
        placeholderTextColor={placeholderColor}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    borderRadius: 100,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  input: {
    fontSize: 17,
    fontFamily: 'Montserrat_400Regular',
  },
});
