import React, { useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  SafeAreaView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Phone, Mail, Trash2, CheckCircle2, Camera, Plus } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useUserStore } from '@/store/userStore';

type ContactItem = {
  id: string;
  value: string;
  label: string;
  isPrimary: boolean;
};

interface SectionHeaderProps {
  title: string;
  onAdd: () => void;
}

const SectionHeader = ({ title, onAdd }: SectionHeaderProps) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <TouchableOpacity onPress={onAdd} style={styles.addButton}>
      <Plus size={16} color="#D97706" />
      <Text style={styles.addButtonText}>Add</Text>
    </TouchableOpacity>
  </View>
);

interface ContactRowProps {
  item: ContactItem;
  type: 'phone' | 'email';
  onSetPrimary: (id: string) => void;
  onDelete: (id: string) => void;
  isLast?: boolean;
}

const ContactRow = ({ item, type, onSetPrimary, onDelete, isLast }: ContactRowProps) => (
  <View style={[styles.rowContainer, !isLast && styles.rowBorder]}>
    <View style={styles.iconContainer}>
      {type === 'phone' ? (
        <Phone size={16} color="#6B7280" />
      ) : (
        <Mail size={16} color="#6B7280" />
      )}
    </View>
    
    <View style={styles.infoContainer}>
      <View style={styles.valueRow}>
        <Text style={styles.valueText}>{item.value}</Text>
        {item.isPrimary && (
          <CheckCircle2 size={16} color="#D97706" style={styles.primaryIcon} />
        )}
      </View>
      <Text style={styles.labelText}>{item.label}</Text>
    </View>

    <View style={styles.actionContainer}>
      {!item.isPrimary && (
        <TouchableOpacity onPress={() => onSetPrimary(item.id)}>
          <Text style={styles.setPrimaryText}>Set Primary</Text>
        </TouchableOpacity>
      )}
      {!item.isPrimary && (
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteButton}>
          <Trash2 size={16} color="#9CA3AF" />
        </TouchableOpacity>
      )}
    </View>
  </View>
);

export default function PhoneEmailManagementScreen() {
  const router = useRouter();

  // Use store
  const {
    phones,
    emails,
    contactInfoLoaded,
    isLoadingContactInfo,
    fetchContactInfo,
    addPhone,
    deletePhone,
    setPhonePrimary,
    addEmail,
    deleteEmail,
    setEmailPrimary,
  } = useUserStore();

  // Fetch if not loaded
  useEffect(() => {
    if (!contactInfoLoaded) {
      fetchContactInfo();
    }
  }, [contactInfoLoaded, fetchContactInfo]);

  const handleAddPhone = () => {
    Alert.prompt('Add Phone', 'Enter phone number', async (value) => {
      if (value) {
        await addPhone(value);
      }
    });
  };

  const handleAddEmail = () => {
    Alert.prompt('Add Email', 'Enter email address', async (value) => {
      if (value) {
        await addEmail(value);
      }
    });
  };

  if (isLoadingContactInfo && !contactInfoLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1F2937" />
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={styles.headerTitle}>Phone & Email Management</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarWrapper}>
              <Image 
                source={{ uri: 'https://api.dicebear.com/7.x/avataaars/png?seed=Sarah' }} 
                style={styles.avatarImage} 
              />
            </View>
            <TouchableOpacity style={styles.cameraButton}>
              <Camera size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Phone Numbers Section */}
        <View style={styles.section}>
          <SectionHeader title="Phone Numbers" onAdd={handleAddPhone} />
          <View style={styles.card}>
            {phones.map((phone, index) => (
              <ContactRow 
                key={phone.id}
                item={phone}
                type="phone"
                onSetPrimary={setPhonePrimary}
                onDelete={deletePhone}
                isLast={index === phones.length - 1}
              />
            ))}
          </View>
        </View>

        {/* Email Addresses Section */}
        <View style={styles.section}>
          <SectionHeader title="Email address" onAdd={handleAddEmail} />
          <View style={styles.card}>
            {emails.map((email, index) => (
              <ContactRow 
                key={email.id}
                item={email}
                type="email"
                onSetPrimary={setEmailPrimary}
                onDelete={deleteEmail}
                isLast={index === emails.length - 1}
              />
            ))}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarWrapper: {
    width: 80, // Slightly smaller than Profile screen
    height: 80,
    borderRadius: 40,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1F2937',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '400',
    color: '#374151',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#D97706', // Amber/Orange color
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
    // Slight shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  iconContainer: {
    marginRight: 12,
  },
  infoContainer: {
    flex: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  valueText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '400',
  },
  primaryIcon: {
    marginTop: 1,
  },
  labelText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  setPrimaryText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '400',
  },
  deleteButton: {
    padding: 4,
  },
});
