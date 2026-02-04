import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Switch, Image, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, AlertCircle, Plus, Calendar, Check } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { emailApi, EmailConnection, EmailProvider } from '../api/emailApi';
import { toast } from '@/hooks/useToast';

// Gmail icon SVG component
const GmailIcon = ({ size = 38 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 38 38" fill="none">
    <Path d="M35.72 19.3936C35.72 18.1586 35.6092 16.9711 35.4033 15.8311H19V22.5761H28.3733C27.9617 24.7452 26.7267 26.5819 24.8742 27.8169V32.2027H30.5267C33.82 29.1627 35.72 24.6977 35.72 19.3936Z" fill="#4285F4"/>
    <Path d="M18.9995 36.4188C23.702 36.4188 27.6445 34.8671 30.5262 32.2071L24.8737 27.8213C23.322 28.8663 21.3428 29.4996 18.9995 29.4996C14.4712 29.4996 10.6237 26.4438 9.24617 22.3271H3.45117V26.8238C6.31701 32.508 12.1912 36.4188 18.9995 36.4188Z" fill="#34A853"/>
    <Path d="M9.24634 22.3093C8.89801 21.2643 8.69217 20.156 8.69217 19.0002C8.69217 17.8443 8.89801 16.736 9.24634 15.691V11.1943H3.45134C2.26384 13.5377 1.58301 16.1818 1.58301 19.0002C1.58301 21.8185 2.26384 24.4627 3.45134 26.806L7.96384 23.291L9.24634 22.3093Z" fill="#FBBC05"/>
    <Path d="M18.9995 8.51996C21.5645 8.51996 23.8445 9.40663 25.6653 11.1166L30.6528 6.12913C27.6287 3.31079 23.702 1.58496 18.9995 1.58496C12.1912 1.58496 6.31701 5.49579 3.45117 11.1958L9.24617 15.6925C10.6237 11.5758 14.4712 8.51996 18.9995 8.51996Z" fill="#EA4335"/>
  </Svg>
);

// Outlook icon component
const OutlookIcon = ({ size = 38 }: { size?: number }) => (
  <Image 
    source={require('@/assets/images/outlook-icon.png')} 
    style={{ width: size, height: size, resizeMode: 'contain' }}
  />
);

export default function EmailIntegrationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // State
  const [connections, setConnections] = useState<EmailConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConnecting, setIsConnecting] = useState<EmailProvider | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Settings toggles
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [sendReminders, setSendReminders] = useState(true);
  const [syncRecurring, setSyncRecurring] = useState(false);

  // Fetch connections from API
  const fetchConnections = useCallback(async () => {
    try {
      const response = await emailApi.getConnections();
      if (response.success && response.data) {
        setConnections(response.data.connections);
        setError(null);
      } else {
        setError(response.message || 'Failed to load connections');
      }
    } catch (err) {
      console.error('Failed to fetch email connections:', err);
      setError('Failed to load email connections');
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
      toast.success(`Email connected successfully!`);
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

  // Connect email provider
  const handleConnect = async (provider: EmailProvider) => {
    setIsConnecting(provider);
    setError(null);
    
    try {
      // Get OAuth URL from backend
      const response = await emailApi.getAuthUrl(provider);
      
      if (!response.success || !response.data?.authUrl) {
        throw new Error(response.message || 'Failed to get authorization URL');
      }

      // Open OAuth URL in browser
      const result = await WebBrowser.openAuthSessionAsync(
        response.data.authUrl,
        'followupnow://email/callback'
      );

      if (result.type === 'success') {
        // The backend handles the callback and redirects back to the app
        // Refresh connections after successful auth
        await fetchConnections();
        toast.success('Email connected successfully!');
      } else if (result.type === 'cancel') {
        // User cancelled
        console.log('OAuth cancelled by user');
      }
    } catch (err: any) {
      console.error('Email connection error:', err);
      setError(err.message || 'Failed to connect email');
      toast.error('Failed to connect email');
    } finally {
      setIsConnecting(null);
    }
  };

  // Disconnect email
  const handleDisconnect = (connection: EmailConnection) => {
    Alert.alert(
      'Disconnect Email',
      `Are you sure you want to disconnect ${connection.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await emailApi.disconnect(connection._id);
              if (response.success) {
                setConnections(prev => prev.filter(c => c._id !== connection._id));
                toast.success('Email disconnected');
              } else {
                toast.error(response.message || 'Failed to disconnect');
              }
            } catch (err) {
              console.error('Disconnect error:', err);
              toast.error('Failed to disconnect email');
            }
          },
        },
      ]
    );
  };

  // Check if provider is connected
  const isProviderConnected = (provider: EmailProvider) => {
    return connections.some(c => c.provider === provider);
  };

  // Get connection for provider
  const getConnection = (provider: EmailProvider) => {
    return connections.find(c => c.provider === provider);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.loadingText}>Loading email connections...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Email Integration</Text>
            <Text style={styles.headerSubtitle}>
                Sync your Email for automated{'\n'}follow-ups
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
        
        {/* Connect Email Section */}
        <Text style={styles.sectionTitle}>Connect Email</Text>

        {/* Gmail Card */}
        <View style={styles.emailCard}>
          <View style={styles.emailIconContainer}>
            <GmailIcon size={40} />
          </View>
          <View style={styles.emailInfo}>
            <View style={styles.emailHeaderRow}>
              <Text style={styles.emailName}>Gmail</Text>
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
            <Text style={styles.emailAddress}>
              {getConnection('google')?.email || 'Not connected'}
            </Text>
            {isProviderConnected('google') && (
              <Text style={styles.syncingText}>Synced</Text>
            )}
          </View>
        </View>

        {/* Outlook Card */}
        <View style={styles.emailCard}>
          <View style={styles.emailIconContainer}>
            <OutlookIcon size={40} />
          </View>
          <View style={styles.emailInfo}>
            <View style={styles.emailHeaderRow}>
              <Text style={styles.emailName}>Microsoft Outlook</Text>
              {isProviderConnected('microsoft') ? (
                <TouchableOpacity 
                  style={styles.connectedBadge}
                  onPress={() => {
                    const conn = getConnection('microsoft');
                    if (conn) handleDisconnect(conn);
                  }}
                >
                  <Check size={12} color="#166534" strokeWidth={3} />
                  <Text style={styles.connectedText}>Connected</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.connectButton}
                  onPress={() => handleConnect('microsoft')}
                  disabled={isConnecting === 'microsoft'}
                >
                  {isConnecting === 'microsoft' ? (
                    <ActivityIndicator size="small" color="#854D0E" />
                  ) : (
                    <Text style={styles.connectButtonText}>Connect</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.emailAddress}>
              {getConnection('microsoft')?.email || 'Not connected'}
            </Text>
            {isProviderConnected('microsoft') && (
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
                <Text style={styles.infoTitle}>Email Syncing</Text>
                <Text style={styles.infoText}>
                  We'll automatically detect when you meet with contacts and trigger personalized follow-up sequences based on your calendar events.
                </Text>
            </View>
        </View>

        {/* Follow-Up Settings Section */}
        <Text style={styles.sectionTitle}>Follow-Up Settings</Text>
        
        <View style={styles.settingsCard}>
          {/* Setting 1 */}
          <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Auto-schedule follow-ups after meetings</Text>
                  <Text style={styles.settingDescription}>Automatically create follow-up tasks after email events</Text>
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
                  value={sendReminders} 
                  onValueChange={setSendReminders}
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
  emailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F6F6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  emailIconContainer: {
    marginRight: 16,
  },
  emailInfo: {
    flex: 1,
  },
  emailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  emailName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  emailAddress: {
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
    marginVertical: 4,
  },
});
