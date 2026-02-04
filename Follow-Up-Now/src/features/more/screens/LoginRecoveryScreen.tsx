import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView, 
  Switch,
  Platform,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { 
  ChevronLeft, 
  ShieldCheck, 
  Smartphone, 
  Fingerprint, 
  Mail, 
  ChevronRight,
  Key
} from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { useAuthStore } from '@/store/authStore';
import { biometricService } from '@/lib/biometricService';

const StatusCard = () => (
  <View style={styles.statusCard}>
    <View style={styles.statusIconContainer}>
      <ShieldCheck size={24} color="#FFFFFF" />
    </View>
    <View style={styles.statusContent}>
      <Text style={styles.statusTitle}>Account Secured</Text>
      <Text style={styles.statusDescription}>
        Your account has two-factor authentication enabled and recovery options configured.
      </Text>
    </View>
  </View>
);

interface ToggleItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  showBorder?: boolean;
}

const ToggleItem = ({ icon, title, subtitle, value, onValueChange, showBorder = true }: ToggleItemProps) => (
  <View style={[styles.itemContainer, showBorder && styles.itemBorder]}>
    <View style={styles.itemLeft}>
      <View style={styles.iconWrapper}>
        {icon}
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemSubtitle}>{subtitle}</Text>
      </View>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: '#E5E7EB', true: '#FCD34D' }}
      thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : value ? '#FFFFFF' : '#F4F3F4'}
      ios_backgroundColor="#E5E7EB"
    />
  </View>
);

interface ActionItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
  showBorder?: boolean;
}

const ActionItem = ({ icon, title, subtitle, onPress, showBorder = true }: ActionItemProps) => (
  <TouchableOpacity onPress={onPress} style={[styles.itemContainer, showBorder && styles.itemBorder]}>
    <View style={styles.itemLeft}>
      <View style={styles.iconWrapper}>
        {icon}
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemSubtitle}>{subtitle}</Text>
      </View>
    </View>
    <ChevronRight size={20} color="#9CA3AF" />
  </TouchableOpacity>
);

export default function LoginRecoveryScreen() {
  const router = useRouter();
  const { phones, emails } = useUserStore();
  const { biometricEnabled, setBiometricEnabled } = useAuthStore();
  
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('Face ID / Touch ID');

  useEffect(() => {
    const checkBiometric = async () => {
      const supported = await biometricService.isSupported();
      setBiometricSupported(supported);
      if (supported) {
        const type = await biometricService.getBiometricType();
        setBiometricType(type === 'facial' ? 'Face ID' : type === 'fingerprint' ? 'Touch ID' : 'Biometric');
      }
    };
    checkBiometric();
  }, []);

  const handleBiometricToggle = async (enabled: boolean) => {
    if (enabled) {
      if (!biometricSupported) {
        Alert.alert('Not Available', 'Biometric authentication is not available on this device.');
        return;
      }
      const success = await biometricService.authenticate('Authenticate to enable biometric login');
      if (success) {
        setBiometricEnabled(true);
      }
    } else {
      setBiometricEnabled(false);
    }
  };

  const primaryPhone = phones.find(p => p.isPrimary)?.value || '';
  const primaryEmail = emails.find(e => e.isPrimary)?.value || '';

  const maskPhone = (phone: string) => {
    if (!phone) return 'Not configured';
    const last4 = phone.slice(-4);
    return `SMS to •••• ${last4}`;
  };

  const maskEmail = (email: string) => {
    if (!email) return 'Not configured';
    const [name, domain] = email.split('@');
    if (!name || name.length < 2) return email;
    return `${name[0]}***@${domain}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Login & Recovery</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <StatusCard />

        {/* Authentication Section */}
        <Text style={styles.sectionTitle}>Authentication</Text>
        <View style={styles.sectionCard}>
          <ToggleItem
            icon={<Smartphone size={20} color="#6B7280" />}
            title="Two-Factor Authentication"
            subtitle={maskPhone(primaryPhone)}
            value={twoFactorEnabled}
            onValueChange={setTwoFactorEnabled}
          />
          <ToggleItem
            icon={<Fingerprint size={20} color="#6B7280" />}
            title="Biometric Login"
            subtitle={biometricType}
            value={biometricEnabled}
            onValueChange={handleBiometricToggle}
            showBorder={false}
          />
        </View>

        {/* Recovery Options Section */}
        <Text style={styles.sectionTitle}>Recovery Options</Text>
        <View style={styles.sectionCard}>
          <ActionItem
            icon={<Mail size={20} color="#6B7280" />}
            title="Recovery Email"
            subtitle={maskEmail(primaryEmail)}
            onPress={() => {}} 
          />
          <ActionItem
            icon={<Smartphone size={20} color="#6B7280" />}
            title="Recovery Phone"
            subtitle={primaryPhone ? `+1 ••• ••• ${primaryPhone.slice(-4)}` : 'Not configured'}
            onPress={() => {}}
          />
          <ActionItem
            icon={<Key size={20} color="#6B7280" />}
            title="Backup Codes"
            subtitle="8 codes remaining"
            onPress={() => {}}
            showBorder={false}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // Light gray background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    padding: 16,
  },
  statusCard: {
    flexDirection: 'row',
    backgroundColor: '#ECFDF5', // Green-50
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  statusIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981', // Green-500
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#065F46', // Green-800
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 13,
    color: '#047857', // Green-700
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  itemSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
});
