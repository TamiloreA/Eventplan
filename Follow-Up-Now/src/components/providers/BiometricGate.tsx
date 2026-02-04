import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { biometricService } from '@/lib/biometricService';
import { Fingerprint, RefreshCw } from 'lucide-react-native';

interface BiometricGateProps {
  children: React.ReactNode;
}

export function BiometricGate({ children }: BiometricGateProps) {
  const { isAuthenticated, biometricEnabled } = useAuthStore();
  const [isLocked, setIsLocked] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const authenticate = useCallback(async () => {
    if (!biometricEnabled || !isAuthenticated) {
      setIsLocked(false);
      return;
    }

    setIsAuthenticating(true);
    const success = await biometricService.authenticate('Unlock Follow Up Now');
    setIsLocked(!success);
    setIsAuthenticating(false);
  }, [biometricEnabled, isAuthenticated]);

  useEffect(() => {
    authenticate();
  }, [authenticate]);

  if (!isAuthenticated || !biometricEnabled) {
    return <>{children}</>;
  }

  if (isLocked) {
    return (
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Fingerprint size={64} color="#6B7280" />
        </View>
        <Text style={styles.title}>App Locked</Text>
        <Text style={styles.subtitle}>Authenticate to continue</Text>
        
        {isAuthenticating ? (
          <ActivityIndicator size="large" color="#D97706" style={styles.loader} />
        ) : (
          <TouchableOpacity style={styles.button} onPress={authenticate}>
            <RefreshCw size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  loader: {
    marginTop: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D97706',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
