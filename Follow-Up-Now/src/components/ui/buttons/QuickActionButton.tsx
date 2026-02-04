import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface QuickActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  iconBackgroundColor?: string;
}

export function QuickActionButton({ 
  icon, 
  label, 
  onPress,
  iconBackgroundColor,
}: QuickActionButtonProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={[styles.iconContainer, iconBackgroundColor ? { backgroundColor: iconBackgroundColor } : null]}>
        {icon}
      </View>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    height: 167, // For 2-column grid
    aspectRatio: 1, // Make it square
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    // Shadow for Android
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconContainer: {
    width: 56.0264892578125,
    height: 56.0264892578125,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '500',
    textAlign: 'center',
  },
});

