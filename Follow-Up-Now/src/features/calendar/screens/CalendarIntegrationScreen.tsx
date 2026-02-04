import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Switch, Image, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, Plus, AlertCircle, Calendar } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { calendarApi } from '../api/calendarApi';
import { toast } from '@/hooks/useToast';
import type { CalendarProvider, CalendarConnection } from '@/types/calendar';

export default function CalendarIntegrationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // State
  const [connections, setConnections] = useState<CalendarConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConnecting, setIsConnecting] = useState<CalendarProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Settings toggles
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [meetingReminders, setMeetingReminders] = useState(true);
  const [syncRecurring, setSyncRecurring] = useState(false);

  // Fetch connections from API
  const fetchConnections = useCallback(async () => {
    try {
      const response = await calendarApi.getConnections();
      if (response.success && response.data) {
        setConnections(response.data.connections);
        setError(null);
      } else {
        setError(response.message || 'Failed to load connections');
      }
    } catch (err) {
      console.error('Failed to fetch calendar connections:', err);
      setError('Failed to load calendar connections');
    }
  }, []);

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchConnections();
      setIsLoading(false);
    };
    loadData();
  }, [fetchConnections]);

  // Handle deep link callback (when returning from OAuth)
  useEffect(() => {
    if (params.success === 'true') {
      toast.success(`Calendar connected successfully!`);
      fetchConnections();
    } else if (params.error) {
      toast.error(`Connection failed: ${params.error}`);
    }
  }, [params.success, params.error]);

  // Pull to refresh
  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchConnections();
    setIsRefreshing(false);
  };

  // Connect calendar provider
  const handleConnect = async (provider: CalendarProvider) => {
    setIsConnecting(provider);
    setError(null);
    
    try {
      // Get OAuth URL from backend
      const response = await calendarApi.getAuthUrl(provider);
      
      if (!response.success || !response.data?.authUrl) {
        throw new Error(response.message || 'Failed to get authorization URL');
      }

      // Open OAuth URL in browser
      const result = await WebBrowser.openAuthSessionAsync(
        response.data.authUrl,
        'followupnow://calendar/callback'
      );

      if (result.type === 'success') {
        // The backend handles the callback and redirects back to the app
        await fetchConnections();
        toast.success('Calendar connected successfully!');
      } else if (result.type === 'cancel') {
        console.log('OAuth cancelled by user');
      }
    } catch (err: any) {
      console.error('Calendar connection error:', err);
      setError(err.message || 'Failed to connect calendar');
      toast.error('Failed to connect calendar');
    } finally {
      setIsConnecting(null);
    }
  };

  // Disconnect calendar
  const handleDisconnect = (connection: CalendarConnection) => {
    Alert.alert(
      'Disconnect Calendar',
      `Are you sure you want to disconnect ${connection.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await calendarApi.disconnect(connection._id);
              if (response.success) {
                setConnections(prev => prev.filter(c => c._id !== connection._id));
                toast.success('Calendar disconnected');
              } else {
                toast.error(response.message || 'Failed to disconnect');
              }
            } catch (err) {
              console.error('Disconnect error:', err);
              toast.error('Failed to disconnect calendar');
            }
          },
        },
      ]
    );
  };

  // Check if provider is connected
  const isProviderConnected = (provider: CalendarProvider) => {
    return connections.some(c => c.provider === provider);
  };

  // Get connection for provider
  const getConnection = (provider: CalendarProvider) => {
    return connections.find(c => c.provider === provider);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.loadingText}>Loading calendar connections...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Calendar Integration</Text>
            <Text style={styles.headerSubtitle}>
                Sync your calendars for automated{'\n'}follow-ups
            </Text>
        </View>
        <View style={styles.placeholderRight} /> 
      </View>

      <ScrollView 
        contentContainerStyle={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#FFD700" />
        }
      >
        
        {/* Error Message */}
        {error && (
          <View style={styles.errorBox}>
            <AlertCircle size={16} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        
        {/* Connect Calendars */}
        <Text style={styles.sectionTitle}>Connect Calendars</Text>
        
        {/* Microsoft Outlook Card */}
        <View style={styles.calendarCard}>
            <View style={styles.calendarIconContainer}>
                <Image 
                    source={require('@/assets/images/outlook-icon.png')} 
                    style={styles.calendarIconImage}
                />
            </View>
            <View style={styles.calendarInfo}>
                <View style={styles.calendarHeaderRow}>
                    <Text style={styles.calendarName}>Microsoft Outlook</Text>
                    {isProviderConnected('outlook') ? (
                      <TouchableOpacity 
                        style={styles.connectedBadge}
                        onPress={() => {
                          const conn = getConnection('outlook');
                          if (conn) handleDisconnect(conn);
                        }}
                      >
                        <Check size={12} color="#166534" strokeWidth={3} />
                        <Text style={styles.connectedText}>Connected</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity 
                        style={styles.connectButton}
                        onPress={() => handleConnect('outlook')}
                        disabled={isConnecting === 'outlook'}
                      >
                        {isConnecting === 'outlook' ? (
                          <ActivityIndicator size="small" color="#854D0E" />
                        ) : (
                          <Text style={styles.connectButtonText}>Connect</Text>
                        )}
                      </TouchableOpacity>
                    )}
                </View>
                <Text style={styles.calendarEmail}>
                  {getConnection('outlook')?.email || 'Not connected'}
                </Text>
                {isProviderConnected('outlook') && (
                  <Text style={styles.syncingText}>Synced</Text>
                )}
            </View>
        </View>

        {/* Google Calendar Card */}
        <View style={styles.calendarCard}>
            <View style={styles.calendarIconContainer}>
                 <Image 
                    source={require('@/assets/images/google-calendar-icon.png')} 
                    style={styles.calendarIconImage}
                />
            </View>
            <View style={styles.calendarInfo}>
                <View style={styles.calendarHeaderRow}>
                    <Text style={styles.calendarName}>Google Calendar</Text>
                    {isProviderConnected('google') ? (
                      <TouchableOpacity 
                        style={styles.connectedBadge}
                        onPress={() => {
                          const conn = getConnection('google');
                          if (conn) handleDisconnect(conn);
                        }}
                      >
                        <Check size={12} color="#166534" strokeWidth={3} />
                        <Text style={styles.connectedText}>Connected</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity 
                        style={styles.connectButton}
                        onPress={() => handleConnect('google')}
                        disabled={isConnecting === 'google'}
                      >
                        {isConnecting === 'google' ? (
                          <ActivityIndicator size="small" color="#854D0E" />
                        ) : (
                          <Text style={styles.connectButtonText}>Connect</Text>
                        )}
                      </TouchableOpacity>
                    )}
                </View>
                <Text style={styles.calendarEmail}>
                  {getConnection('google')?.email || 'Not connected'}
                </Text>
                {isProviderConnected('google') && (
                  <Text style={styles.syncingText}>Synced</Text>
                )}
            </View>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
            <View style={styles.infoIcon}>
                <AlertCircle size={20} color="#F59E0B" />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Calendar Syncing</Text>
                <Text style={styles.infoText}>
                    We'll automatically detect when you meet with contacts and trigger personalized follow-up sequences based on your calendar events.
                </Text>
            </View>
        </View>

        {/* Follow-Up Settings */}
        <Text style={styles.sectionTitle}>Follow-Up Settings</Text>
        
        <View style={styles.settingsCard}>
            {/* Setting 1 */}
            <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Auto-schedule follow-ups after meetings</Text>
                    <Text style={styles.settingDescription}>Automatically create follow-up tasks after calendar events</Text>
                </View>
                <Switch 
                    value={autoSchedule} 
                    onValueChange={setAutoSchedule}
                    trackColor={{ false: '#E5E7EB', true: '#FFD700' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E7EB"
                />
            </View>
            
            <View style={styles.divider} />

            {/* Setting 2 */}
            <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Send meeting reminders</Text>
                    <Text style={styles.settingDescription}>Send SMS reminders 1 hour before meetings</Text>
                </View>
                <Switch 
                    value={meetingReminders} 
                    onValueChange={setMeetingReminders}
                    trackColor={{ false: '#E5E7EB', true: '#FFD700' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E7EB"
                />
            </View>

            <View style={styles.divider} />

             {/* Setting 3 */}
             <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Sync recurring meetings</Text>
                    <Text style={styles.settingDescription}>Include recurring events in follow-up automation</Text>
                </View>
                <Switch 
                    value={syncRecurring} 
                    onValueChange={setSyncRecurring}
                    trackColor={{ false: '#E5E7EB', true: '#FFD700' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E7EB"
                />
            </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTextContainer: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  placeholderRight: {
    width: 32, 
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    marginTop: 8,
  },
  calendarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F6F6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    elevation: 2,
  },
  calendarIconContainer: {
    marginRight: 16,
  },
  calendarIconImage: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  calendarInfo: {
    flex: 1,
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  calendarName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  calendarEmail: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 2,
  },
  syncingText: {
    fontSize: 13,
    color: '#10B981',
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  connectedText: {
    fontSize: 11,
    color: '#166534',
    fontWeight: '600',
    marginLeft: 4,
  },
  connectButton: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 70,
    alignItems: 'center',
  },
  connectButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#854D0E',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#FFD7100D',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    marginTop: 12,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
  },
  settingsCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  settingInfo: {
    flex: 1,
    paddingRight: 16,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
});
