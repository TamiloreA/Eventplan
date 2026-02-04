import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Alert } from 'react-native';
import { 
  User, 
  Phone, 
  Key, 
  Mail, 
  Calendar, 
  Shield, 
  Lock, 
  FileCheck, 
  Download, 
  HelpCircle, 
  MessageSquare, 
  AlertCircle, 
  Info, 
  FileText,
  ChevronRight,
  Star,
  LogOut
} from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useUserStore } from '@/store/userStore';
import { useAuthStore } from '@/store/authStore';

type MenuItemProps = {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  showBorder?: boolean;
};

const MenuItem = ({ icon, label, onPress, showBorder = true }: MenuItemProps) => (
  <TouchableOpacity style={[styles.menuItem, showBorder && styles.menuItemBorder]} onPress={onPress}>
    <View style={styles.menuItemContent}>
      <View style={styles.menuItemIcon}>
        {icon}
      </View>
      <Text style={styles.menuItemLabel}>{label}</Text>
    </View>
    <ChevronRight size={20} color="#9CA3AF" />
  </TouchableOpacity>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionContent}>
      {children}
    </View>
  </View>
);

export default function MoreScreen() {
  const router = useRouter();
  const { profile, profileLoaded, fetchProfile } = useUserStore();
  const { logout } = useAuthStore();

  useEffect(() => {
    if (!profileLoaded) {
      fetchProfile();
    }
  }, [profileLoaded, fetchProfile]);

  const fullName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'Guest';

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
                {/* Placeholder for Memoji - Using a simple Image or View for now */}
                {/* Ideally this would be an image asset */}
                <View style={styles.avatarPlaceholder}>
                     <Image 
                        source={{ uri: 'https://api.dicebear.com/7.x/avataaars/png?seed=Dami' }} 
                        style={styles.avatarImage} 
                     />
                </View>
            </View>
            <Text style={styles.profileName}>{fullName}</Text>
        </View>

        {/* Account Section */}
        <Section title="Account">
          <MenuItem 
            icon={<User size={20} color="#6B7280" />} 
            label="Profile" 
            onPress={() => router.push('/profile')}
          />
          <MenuItem 
            icon={<Phone size={20} color="#6B7280" />} 
            label="Phone & Email Management" 
            onPress={() => router.push('/phone-email-management')}
          />
          <MenuItem 
            icon={<Key size={20} color="#6B7280" />} 
            label="Login & Recovery" 
            onPress={() => router.push('/login-recovery')}
            showBorder={false}
          />
        </Section>

        {/* Integration Section */}
        <Section title="Integration">
          <MenuItem 
            icon={<Mail size={20} color="#6B7280" />} 
            label="Email (Microsoft 365, Gmail)" 
            onPress={() => router.push('/email-integration')}
          />
          <MenuItem 
            icon={<Calendar size={20} color="#6B7280" />} 
            label="Calendar (Outlook, Google)" 
            onPress={() => router.push('/calendar-integration')}
          />

          <MenuItem 
            icon={<Shield size={20} color="#6B7280" />} 
            label="Contact Permissions" 
            showBorder={false}
          />
        </Section>

        {/* Data & Security Section */}
        <Section title="Data & Security">
           <MenuItem 
            icon={<Lock size={20} color="#6B7280" />} 
            label="Privacy Settings" 
          />
          <MenuItem 
            icon={<FileCheck size={20} color="#6B7280" />} 
            label="SOC-2 & Compliance" 
          />
           <MenuItem 
            icon={<Download size={20} color="#6B7280" />} 
            label="Data Export" 
            showBorder={false}
          />
        </Section>

        {/* Support Section */}
        <Section title="Support">
           <MenuItem 
            icon={<HelpCircle size={20} color="#6B7280" />} 
            label="Help Center" 
          />
          <MenuItem 
            icon={<MessageSquare size={20} color="#6B7280" />} 
            label="Contact Support" 
          />
           <MenuItem 
            icon={<AlertCircle size={20} color="#6B7280" />} 
            label="Report an Issue" 
            showBorder={false}
          />
        </Section>

        {/* About Section */}
        <Section title="About">
           <MenuItem 
            icon={<Info size={20} color="#6B7280" />} 
            label="App Version" 
          />
          <MenuItem 
            icon={<FileText size={20} color="#6B7280" />} 
            label="Terms of Service" 
          />
           <MenuItem 
            icon={<FileText size={20} color="#6B7280" />} 
            label="Privacy Policy" 
            showBorder={false}
          />
        </Section>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        
        <View style={{ height: 100 }} /> 
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0E7FF', // Light indigo placeholder
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#3730A3',
    marginLeft: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemIcon: {
    marginRight: 12,
  },
  menuItemLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
});
