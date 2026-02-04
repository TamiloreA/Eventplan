import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ImageSourcePropType } from 'react-native';

interface ContactCardProps {
  name: string;
  role: string;
  company: string;
  avatarUrl?: string;
  avatarSource?: ImageSourcePropType;
  avatarColor?: string;
  onPress?: () => void;
  onViewProfile?: () => void;
  onConnect?: () => void;
}

export function ContactCard({ 
  name, 
  role, 
  company, 
  avatarUrl,
  avatarSource,
  avatarColor = '#E8F4FD',
  onPress,
  onViewProfile,
  onConnect,
}: ContactCardProps) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
  
  // Use onPress as fallback if onViewProfile is not provided
  const handleViewProfile = onViewProfile || onPress;

  return (
    <View style={styles.container}>
      {/* Contact Info Section */}
      <View style={styles.content}>
        {/* Avatar with yellow border */}
        <View style={styles.avatarWrapper}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatarImage} />
            ) : avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.initials}>{initials}</Text>
            )}
          </View>
        </View>
        
        {/* Name and Role */}
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.role}>{role}, {company}</Text>
        </View>
      </View>
      
      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.viewProfileButton} 
            onPress={handleViewProfile}
            activeOpacity={0.7}
          >
            <Text style={styles.viewProfileText}>View profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.connectButton} 
            onPress={onConnect}
            activeOpacity={0.7}
          >
            <Text style={styles.connectText}>Connect</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F9FAFB',
    borderRadius: 24,
    marginBottom: 16,
    padding: 2,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6', // Very subtle border
    overflow: 'hidden', // Ensure children trigger border radius clipping
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20, 
  },
  avatarWrapper: {
    marginRight: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  initials: {
    fontSize: 22,
    fontWeight: '600',
    color: '#374151',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  actionsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 6, 
    borderRadius: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProfileButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#F9FAFB', // Light gray background
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewProfileText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827', // Darker text
  },
  connectButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
});
