import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Linking, Platform, Image } from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { ArrowLeft, Mail, Phone, Building, Briefcase, Calendar, MessageCircle, MapPin, Globe, Linkedin, Check } from 'lucide-react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { contactsApi, Contact } from '@/features/contacts/api/contactsApi';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function ContactDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id, contactData } = useLocalSearchParams<{ id: string; contactData?: string }>();
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasInitialized = useRef(false);
  const isFirstFocus = useRef(true);

  // Initial load from params or fetch
  useEffect(() => {
    if (contactData && !hasInitialized.current) {
      try {
        const c = JSON.parse(contactData) as Contact;
        setContact(c);
        hasInitialized.current = true;
      } catch (err) {
        console.error('Error parsing contact data:', err);
        if (id) fetchContact(id);
      }
    } else if (id && !hasInitialized.current) {
      fetchContact(id);
    }
  }, [id, contactData]);

  // Refetch when returning to screen
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      if (id) {
        fetchContact(id, true);
      }
    }, [id])
  );

  const fetchContact = async (contactId: string, isBackgroundRefresh = false) => {
    try {
      if (!isBackgroundRefresh) setLoading(true);
      const response = await contactsApi.getContact(contactId);
      if (response.success && response.data?.contact) {
        setContact(response.data.contact);
        hasInitialized.current = true;
      } else {
        setError('Failed to load contact details');
      }
    } catch (err) {
      console.error('Error fetching contact:', err);
      setError('Error loading contact');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (contact?.phoneNumbers?.[0]?.value) {
      Linking.openURL(`tel:${contact.phoneNumbers[0].value}`);
    }
  };

  const handleSMS = () => {
    if (contact?.phoneNumbers?.[0]?.value) {
      Linking.openURL(`sms:${contact.phoneNumbers[0].value}`);
    }
  };

  const handleEmail = () => {
    if (contact?.emails?.[0]?.value) {
      Linking.openURL(`mailto:${contact.emails[0].value}`);
    }
  };

  const handleWhatsapp = () => {
     if (contact?.phoneNumbers?.[0]?.value) {
      Linking.openURL(`whatsapp://send?phone=${contact.phoneNumbers[0].value}`);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (error || !contact) {
    return (
      <View style={[styles.errorContainer, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>{error || 'Contact not found'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const firstName = contact.firstName || '';
  const lastName = contact.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim();
  const primaryEmail = contact.emails?.[0]?.value || 'Not set';
  const primaryPhone = contact.phoneNumbers?.[0]?.value || 'Not set';
  const linkedIn = contact.linkedIn || 'Not set';
  const website = contact.website || 'Not set';
  
  // Format role string
  const roleParts = [];
  if (contact.jobTitle) roleParts.push(contact.jobTitle);
  if (contact.company) roleParts.push(contact.company);
  const roleText = roleParts.join(', ');

  // Use actual data from backend
  const dob = contact.dateOfBirth || 'Not set';
  const hobbies = contact.hobbies || [];
  const openToReferrals = contact.openToReferrals ?? false;
  const referralNotes = contact.referralNotes || '';
  const idealClientChips = contact.idealClients || [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ExpoStatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <ArrowLeft color="#111827" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact Profile</Text>
        <TouchableOpacity onPress={() => router.push({
          pathname: '/edit-contact',
          params: { id, contactData: JSON.stringify(contact) }
        })} style={styles.editBtn}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Section */}
        <View style={styles.profileHeader}>
            <View style={[styles.avatar, { backgroundColor: '#FFD700' }]}>
               {contact.avatar ? (
                  <Image source={{ uri: contact.avatar }} style={styles.avatarImage} />
               ) : (
                  <Text style={styles.avatarInitials}>
                    {firstName?.[0]?.toUpperCase()}{lastName?.[0]?.toUpperCase()}
                  </Text>
               )}
            </View>
            <Text style={styles.name}>{fullName}</Text>
            {roleText ? <Text style={styles.role}>{roleText}</Text> : null}
        </View>

        {/* Follow-up actions */}
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Follow-up actions</Text>
        </View>
        <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionItem} onPress={handleCall}>
                <View style={[styles.actionIcon, { backgroundColor: '#EDE9FE' }]}>
                  <Phone size={22} color="#7C3AED" />
                </View>
                <Text style={styles.actionLabel}>Call</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleSMS}>
                <View style={[styles.actionIcon, { backgroundColor: '#DCFCE7' }]}>
                  <MessageCircle size={22} color="#16A34A" />
                </View>
                <Text style={styles.actionLabel}>SMS</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleEmail}>
                <View style={[styles.actionIcon, { backgroundColor: '#FCE7F3' }]}>
                  <Mail size={22} color="#DB2777" />
                </View>
                <Text style={styles.actionLabel}>Email</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleWhatsapp}>
                <View style={[styles.actionIcon, { backgroundColor: '#DCFCE7' }]}>
                  <FontAwesome name="whatsapp" size={24} color="#16A34A" />
                </View>
                <Text style={styles.actionLabel}>Whatsapp</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* Personal Info */}
        <Text style={styles.sectionSubtitle}>Personal Info</Text>
        <View style={styles.card}>
            <View style={styles.gridContainer}>
                <View style={styles.gridItem}>
                    <View style={styles.gridIconRow}>
                        <FontAwesome name="user-o" size={14} color="#6B7280" />
                        <Text style={styles.gridLabel}>First Name</Text>
                    </View>
                    <Text style={styles.gridValue} numberOfLines={1}>{firstName}</Text>
                </View>
                
                <View style={styles.gridItem}>
                    <View style={styles.gridIconRow}>
                        <Briefcase size={14} color="#6B7280" />
                        <Text style={styles.gridLabel}>Job Title</Text>
                    </View>
                    <Text style={styles.gridValue} numberOfLines={1}>{contact.jobTitle || 'N/A'}</Text>
                </View>
                
                <View style={styles.gridItem}>
                     <View style={styles.gridIconRow}>
                        <Building size={14} color="#6B7280" />
                        <Text style={styles.gridLabel}>Company</Text>
                    </View>
                    <Text style={styles.gridValue} numberOfLines={1}>{contact.company || 'N/A'}</Text>
                </View>

                <View style={styles.gridItem}>
                     <View style={styles.gridIconRow}>
                         <FontAwesome name="user-o" size={14} color="#6B7280" />
                        <Text style={styles.gridLabel}>DOB</Text>
                    </View>
                    <Text style={styles.gridValue}>{dob}</Text>
                </View>
            </View>
        </View>

        {/* Contact Details */}
        <Text style={styles.sectionSubtitle}>Contact Details</Text>
        <View style={styles.card}>
            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email Address</Text>
                <Text style={styles.detailValue}>{primaryEmail}</Text>
            </View>
            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone Number</Text>
                <Text style={styles.detailValue}>{primaryPhone}</Text>
            </View>
            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>LinkedIn Profile</Text>
                <Text style={styles.detailValue}>{linkedIn}</Text>
            </View>
            <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.detailLabel}>Website</Text>
                <Text style={styles.detailValue}>{website}</Text>
            </View>
        </View>

        {/* Hobbies */}
        <Text style={styles.sectionSubtitle}>Hobbies</Text>
        <View style={styles.hobbiesContainer}>
            {hobbies.map((hobby, index) => (
                <View key={index} style={styles.hobbyChip}>
                    <Text style={styles.hobbyText}>{hobby}</Text>
                </View>
            ))}
        </View>

        {/* Referrals */}
        <Text style={styles.sectionSubtitle}>Open to more referrals?</Text>
        <View style={styles.referralCard}>
            <View style={styles.referralBadge}>
                <Text style={styles.referralBadgeText}>{openToReferrals ? 'Yes' : 'No'}</Text>
            </View>
            {openToReferrals && (
              <>
                <Text style={styles.referralQuestion}>
                    Who are good referral to give & receive business?
                </Text>
                <View style={styles.referralAnswerBox}>
                    <Text style={styles.referralAnswerText}>
                        {referralNotes || 'No details provided'}
                    </Text>
                </View>
              </>
            )}
        </View>

        {/* Ideal Client */}
        <Text style={styles.sectionSubtitle}>Ideal client?</Text>
        <View style={styles.idealClientContainer}>
            {idealClientChips.map((client, index) => (
                <View key={index} style={styles.clientChip}>
                    <Text style={styles.clientText}>{client}</Text>
                    <View style={styles.checkBadge}>
                        <Check size={10} color="#fff" />
                    </View>
                </View>
            ))}
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', 
    paddingTop: Platform.OS === 'android' ? ExpoStatusBar.currentHeight: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  backButton: {
    padding: 10,
  },
  backButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  editBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '600',
    color: '#111827',
  },
  name: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  role: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 24,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 35,
  },
  actionItem: {
    alignItems: 'center',
    width: 75,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111827',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    // marginVertical: 20,
    marginHorizontal: 20,
  },
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 20,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: '45%', // Slight gap accommodation
    marginBottom: 8,
  },
  gridIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 6,
  },
  gridLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  gridValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  detailRow: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  hobbiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  hobbyChip: {
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#fff',
  },
  hobbyText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  referralCard: {
    marginHorizontal: 20,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 20,
  },
  referralBadge: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  referralBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  referralQuestion: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    marginBottom: 12,
    lineHeight: 20,
  },
  referralAnswerBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  referralAnswerText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  idealClientContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
  },
  clientText: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '400',
  },
  checkBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
