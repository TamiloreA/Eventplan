import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TextInput, 
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { 
  Search, 
  Upload,
  Sparkles,
} from 'lucide-react-native';
import { 
  NotificationBellIcon, 
  EditFollowUpMessageIcon,
  AddContactIcon,
} from '../../../components/ui/icons/HomeIcons';
import { QuickActionButton } from '../../../components/ui/buttons/QuickActionButton';
import { ContactCard } from '../../../components/ui/cards/ContactCard';
import { useUserStore } from '@/store/userStore';
import { useConnectModalStore } from '@/store/connectModalStore';
import { contactsApi, Contact } from '@/features/contacts/api/contactsApi';

// Avatar colors for contacts without images
const AVATAR_COLORS = ['#FEF3C7', '#FCE7F3', '#DBEAFE', '#DCFCE7', '#E9D5FF', '#FED7AA'];

export default function HomeScreen() {
  const router = useRouter();
  const { profile, profileLoaded, fetchProfile } = useUserStore();
  const { openConnect } = useConnectModalStore();
  const [recentContacts, setRecentContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  
  useEffect(() => {
    if (!profileLoaded) {
      fetchProfile();
    }
  }, [profileLoaded, fetchProfile]);

  // Refetch contacts whenever the screen gains focus (e.g., after importing)
  useFocusEffect(
    useCallback(() => {
      fetchRecentContacts();
    }, [])
  );
  
  const fetchRecentContacts = async () => {
    try {
      setLoadingContacts(true);
      const response = await contactsApi.getContacts(1, 5); // Get first 5 contacts
      if (response.success && response.data?.contacts) {
        setRecentContacts(response.data.contacts);
      }
    } catch (error) {
      console.error('Failed to fetch recent contacts:', error);
    } finally {
      setLoadingContacts(false);
    }
  };

  const getAvatarColor = (index: number) => AVATAR_COLORS[index % AVATAR_COLORS.length];
  
  const fullName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'Guest';
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Fixed Header */}
      <View style={styles.header}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileLeft}>
            <View style={styles.avatar}>
              <Image 
                source={require('../../../../assets/images/avatar-alex.png')} 
                style={styles.avatarImage} 
              />
            </View>
            <View>
              <Text style={styles.welcomeText}>Welcome back</Text>
              <Text style={styles.userName}>{fullName}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <NotificationBellIcon size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#9CA3AF" />
          <TextInput
            placeholder="Search contacts"
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contactList}
      >
        {/* Quick Actions Grid */}
        <View style={styles.quickActionsGrid}>
          <QuickActionButton
            icon={<EditFollowUpMessageIcon size={28} color="#FFFFFF" />}
            label="Edit Follow-up"
            iconBackgroundColor="#9810FA"
            onPress={() => router.push('/edit-followup')}
          />
          <QuickActionButton
            icon={<Upload size={28.022079467773438} color="#FFFFFF" />}
            label="Import"
            iconBackgroundColor="#00A63E"
            onPress={() => { router.push('/import-contacts'); }}
          />
          <QuickActionButton
            icon={<AddContactIcon size={28} color="#FFFFFF" />}
            label="Add Contact"
            iconBackgroundColor="#4B4BEA"
            onPress={() => router.push('/add-contact')}
          />
          <QuickActionButton
            icon={<Sparkles size={28.022079467773438} color="#FFFFFF" />}
            label="AI Tools"
            iconBackgroundColor="#F54900" // Orange
            onPress={() => { router.push('/ai-tools'); }}
          />
        </View>

        {/* Recent Contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Contacts</Text>
          
          {loadingContacts ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#9333EA" />
              <Text style={styles.loadingText}>Loading contacts...</Text>
            </View>
          ) : recentContacts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No contacts yet</Text>
              <Text style={styles.emptySubtext}>Import contacts to get started</Text>
            </View>
          ) : (
            recentContacts.map((contact, index) => (
              <ContactCard
                key={contact._id}
                name={`${contact.firstName} ${contact.lastName || ''}`.trim()}
                role={contact.jobTitle || ''}
                company={contact.company || ''}
                avatarColor={getAvatarColor(index)}
                onViewProfile={() => router.push({
                  pathname: '/contact-details',
                  params: { id: contact._id, contactData: JSON.stringify(contact) }
                })}
                onConnect={() => openConnect(contact)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: '#FFFFFF',
  },
  profileSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  welcomeText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#6B7280',
    marginBottom: 2,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 0,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#111827',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  contactList: {
    paddingBottom: 100,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#6B7280',
  },
});
