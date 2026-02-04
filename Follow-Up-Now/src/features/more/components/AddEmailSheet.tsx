import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { X, Check } from 'lucide-react-native';
import { BottomDrawer } from '@/components/ui/modals/BottomDrawer';
import Svg, { Path } from 'react-native-svg';

// Gmail icon SVG component
const GmailIcon = ({ size = 38 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 38 38" fill="none">
    <Path d="M35.72 19.3936C35.72 18.1586 35.6092 16.9711 35.4033 15.8311H19V22.5761H28.3733C27.9617 24.7452 26.7267 26.5819 24.8742 27.8169V32.2027H30.5267C33.82 29.1627 35.72 24.6977 35.72 19.3936Z" fill="#4285F4"/>
    <Path d="M18.9995 36.4188C23.702 36.4188 27.6445 34.8671 30.5262 32.2071L24.8737 27.8213C23.322 28.8663 21.3428 29.4996 18.9995 29.4996C14.4712 29.4996 10.6237 26.4438 9.24617 22.3271H3.45117V26.8238C6.31701 32.508 12.1912 36.4188 18.9995 36.4188Z" fill="#34A853"/>
    <Path d="M9.24634 22.3093C8.89801 21.2643 8.69217 20.156 8.69217 19.0002C8.69217 17.8443 8.89801 16.736 9.24634 15.691V11.1943H3.45134C2.26384 13.5377 1.58301 16.1818 1.58301 19.0002C1.58301 21.8185 2.26384 24.4627 3.45134 26.806L7.96384 23.291L9.24634 22.3093Z" fill="#FBBC05"/>
    <Path d="M18.9995 8.51996C21.5645 8.51996 23.8445 9.40663 25.6653 11.1166L30.6528 6.12913C27.6287 3.31079 23.702 1.58496 18.9995 1.58496C12.1912 1.58496 6.31701 5.49579 3.45117 11.1958L9.24617 15.6925C10.6237 11.5758 14.4712 8.51996 18.9995 8.51996Z" fill="#EA4335"/>
  </Svg>
);

export type EmailProvider = 'microsoft' | 'google';

interface AddEmailSheetProps {
  visible: boolean;
  onClose: () => void;
  onConnect: (provider: EmailProvider) => void;
  isLoading?: boolean;
  connectingProvider?: EmailProvider | null;
  connectedProviders?: EmailProvider[];
}

export const AddEmailSheet = ({ 
  visible,
  onClose, 
  onConnect,
  isLoading,
  connectingProvider,
  connectedProviders = []
}: AddEmailSheetProps) => {

  return (
    <BottomDrawer visible={visible} onClose={onClose} height={0.45}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Add Email</Text>
          <Text style={styles.subtitle}>Select an email provider to add</Text>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color="#000" />
        </TouchableOpacity>
      </View>
      
      {/* Provider List */}
      <View style={styles.providerList}>
        {/* Microsoft 365 */}
        <TouchableOpacity 
          style={[
            styles.providerCard,
            connectedProviders.includes('microsoft') && styles.providerCardConnected
          ]}
          onPress={() => !connectedProviders.includes('microsoft') && onConnect('microsoft')}
          disabled={isLoading || connectedProviders.includes('microsoft')}
        >
          <View style={styles.providerIconContainer}>
            <Image 
              source={require('@/assets/images/outlook-icon.png')} 
              style={styles.providerIcon}
            />
          </View>
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>Microsoft 365</Text>
            <Text style={styles.providerDescription}>Sync your Outlook email</Text>
          </View>
          {connectedProviders.includes('microsoft') ? (
             <View style={styles.connectedBadge}>
                <Check size={12} color="#166534" strokeWidth={3} />
                <Text style={styles.connectedText}>Connected</Text>
             </View>
          ) : connectingProvider === 'microsoft' ? (
             <ActivityIndicator size="small" color="#000" />
          ) : null}
        </TouchableOpacity>

        {/* Gmail */}
        <TouchableOpacity 
          style={[
            styles.providerCard,
            connectedProviders.includes('google') && styles.providerCardConnected
          ]}
          onPress={() => !connectedProviders.includes('google') && onConnect('google')}
          disabled={isLoading || connectedProviders.includes('google')}
        >
          <View style={styles.providerIconContainer}>
            <GmailIcon size={38} />
          </View>
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>Gmail</Text>
            <Text style={styles.providerDescription}>Sync your Google email</Text>
            {connectedProviders.includes('google') && (
                <Text style={styles.syncingText}>Syncing...</Text>
            )}
          </View>
          {connectedProviders.includes('google') ? (
             <View style={styles.connectedBadge}>
                <Check size={12} color="#166534" strokeWidth={3} />
                <Text style={styles.connectedText}>Connected</Text>
             </View>
          ) : connectingProvider === 'google' ? (
             <ActivityIndicator size="small" color="#000" />
          ) : null}
        </TouchableOpacity>
      </View>
      
      <View style={{ height: 40 }} />
    </BottomDrawer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
    marginTop: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
  },
  closeButton: {
    padding: 4,
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    marginTop: 4,
  },
  providerList: {
    gap: 16,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    elevation: 2,
  },
  providerCardConnected: {
    backgroundColor: '#F9FAFB',
    borderColor: '#F3F4F6',
  },
  providerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12, 
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  providerIcon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  providerDescription: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
  },
  syncingText: {
    fontSize: 12,
    color: '#10B981',
    marginTop: 2,
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  connectedText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '600',
    marginLeft: 4,
  },
});
