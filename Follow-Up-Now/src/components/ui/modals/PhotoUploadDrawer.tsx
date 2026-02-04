import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomDrawer } from './BottomDrawer';
import { Image, Camera } from 'lucide-react-native';

interface PhotoUploadDrawerProps {
  visible: boolean;
  onClose: () => void;
  onUploadFromPhotos: () => void;
  onCamera: () => void;
}

export function PhotoUploadDrawer({ 
  visible, 
  onClose, 
  onUploadFromPhotos, 
  onCamera 
}: PhotoUploadDrawerProps) {
  return (
    <BottomDrawer
      visible={visible}
      onClose={onClose}
      height={0.25}
    >
      <View style={styles.contentContainer}>
        <TouchableOpacity 
          onPress={onUploadFromPhotos}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Upload from Photos</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={onCamera}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Camera</Text>
        </TouchableOpacity>
      </View>
    </BottomDrawer>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingTop: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
});
