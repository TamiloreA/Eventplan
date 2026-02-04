import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { useUserStore } from '@/store/userStore';

interface InfoFieldProps {
  label: string;
  value: string;
}

const InfoField = ({ label, value }: InfoFieldProps) => (
  <View style={styles.infoField}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value || '-'}</Text>
  </View>
);

interface TagProps {
  label: string;
  selected?: boolean;
}

const Tag = ({ label, selected }: TagProps) => (
  <View style={[styles.tag, selected && styles.tagSelected]}>
    <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{label}</Text>
    {selected && (
      <View style={styles.checkmark}>
        <Text style={styles.checkmarkText}>✓</Text>
      </View>
    )}
  </View>
);

export default function ProfileScreen() {
  const router = useRouter();

  // Use store
  const { profile, profileLoaded, isLoadingProfile, fetchProfile, updateProfile, phones, emails, fetchContactInfo } = useUserStore();

  // Local state for form (synced from store)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');

  // Fetch profile when screen loads - always refresh to get latest completion data
  useEffect(() => {
    // Force refresh every time to get latest completion percentage
    useUserStore.setState({ profileLoaded: false });
    fetchProfile();
    fetchContactInfo();
  }, [fetchProfile, fetchContactInfo]);

  // Sync local state when profile loads
  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setJobTitle(profile.title || '');
      setCompany(profile.company || '');
    }
  }, [profile]);

  // Save profile on blur
  const saveProfile = useCallback(async () => {
    await updateProfile({
      firstName,
      lastName,
      title: jobTitle,
      company,
    });
  }, [firstName, lastName, jobTitle, company, updateProfile]);

  // Handle edit press
  const handleEdit = useCallback(async () => {
    // Save current state before navigating
    await saveProfile();
    // Navigate to edit screen or toggle edit mode
    // For now, we'll just save
  }, [saveProfile]);

  // Calculate profile completion percentage
  const calculateProfileCompletion = useCallback(() => {
    if (!profile) return 0;
    
    let filled = 0;
    const total = 8;
    
    // Check each field
    if (profile.firstName) filled++;
    if (profile.title) filled++;
    if (profile.company) filled++;
    if (profile.dateOfBirth) filled++;
    if (profile.hobbies && profile.hobbies.length > 0) filled++;
    if (profile.openToReferrals !== undefined && profile.openToReferrals !== null) filled++;
    if (profile.idealClients && profile.idealClients.length > 0) filled++;
    if (profile.avatar) filled++;
    
    return Math.round((filled / total) * 100);
  }, [profile]);

  // Get the next incomplete step in the profile flow
  const getNextIncompleteStep = useCallback(() => {
    if (!profile) return '/complete-profile';
    
    // Check in order of the profile flow
    if (!profile.title || !profile.company) return '/complete-profile';
    if (!profile.dateOfBirth) return '/(auth)/date-of-birth';
    if (!profile.hobbies || profile.hobbies.length === 0) return '/(auth)/hobbies';
    if (profile.openToReferrals === undefined || profile.openToReferrals === null) return '/(auth)/referrals';
    if (!profile.idealClients || profile.idealClients.length === 0) return '/(auth)/ideal-client';
    if (!profile.avatar) return '/(auth)/upload-photo';
    
    // All complete - go to first screen anyway
    return '/complete-profile';
  }, [profile]);

  const completionPercentage = calculateProfileCompletion();

  if (isLoadingProfile && !profileLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1F2937" />
        </View>
      </SafeAreaView>
    );
  }

  const fullName = `${firstName} ${lastName}`.trim() || 'Sarah Miller';
  const subtitle = jobTitle && company
    ? `${jobTitle}, ${company}`
    : jobTitle || company || 'VP of Marketing, Acme Corp';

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
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header Section */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: profile?.avatar || 'https://api.dicebear.com/7.x/avataaars/png?seed=Sarah' }}
              style={styles.avatarImage}
            />
          </View>
          <Text style={styles.profileName}>{fullName}</Text>
          <Text style={styles.profileSubtitle}>{subtitle}</Text>
        </View>

        {/* Complete Your Profile Banner - hide when 100% complete */}
        {completionPercentage < 100 && (
          <View style={styles.banner}>
            <View style={styles.bannerContent}>
              <View style={styles.bannerTitleRow}>
                <Text style={styles.bannerTitle}>Profile Completion</Text>
                <Text style={styles.bannerPercentage}>{completionPercentage}%</Text>
              </View>
              <Text style={styles.bannerSubtitle}>
                Finish setting up your profile to unlock more personalized follow-ups.
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.bannerContinue}
              onPress={() => router.push(getNextIncompleteStep() as any)}
            >
              <Text style={styles.bannerContinueText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Personal Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Info</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <InfoField label="First Name" value={firstName} />
              <InfoField label="Job Title" value={jobTitle} />
            </View>
            <View style={styles.infoRow}>
              <InfoField label="Company" value={company} />
              <InfoField label="DOB" value={profile?.dateOfBirth || '-'} />
            </View>
          </View>
        </View>

        {/* Contact Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Details</Text>
          <View style={styles.infoCard}>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>Email Address</Text>
              <Text style={styles.contactValue}>{emails[0]?.value || '-'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>Phone Number</Text>
              <Text style={styles.contactValue}>{phones[0]?.value || '-'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>LinkedIn Profile</Text>
              <Text style={styles.contactValue}>{profile?.linkedIn || '-'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>Website</Text>
              <Text style={styles.contactValue}>{profile?.website || '-'}</Text>
            </View>
          </View>
        </View>

        {/* Hobbies Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hobbies</Text>
          <View style={styles.tagsContainer}>
            {profile?.hobbies && profile.hobbies.length > 0 ? (
              profile.hobbies.map((hobby, index) => (
                <Tag key={index} label={hobby} />
              ))
            ) : (
              <Text style={styles.emptyText}>No hobbies added</Text>
            )}
          </View>
        </View>

        {/* Open to Referrals Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Open to more referrals?</Text>
          <View style={styles.tagsContainer}>
            {profile?.openToReferrals !== undefined && profile?.openToReferrals !== null ? (
              <Tag label={profile.openToReferrals ? 'Yes' : 'No'} selected />
            ) : (
              <Text style={styles.emptyText}>Not specified</Text>
            )}
          </View>
        </View>

        {/* Referral Question Section */}
        {profile?.referralNotes && (
          <View style={styles.section}>
            <Text style={styles.sectionQuestion}>
              Who are good referral to give & receive business?
            </Text>
            <View style={styles.answerCard}>
              <Text style={styles.answerText}>
                {profile.referralNotes}
              </Text>
            </View>
          </View>
        )}

        {/* Ideal Client Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ideal client?</Text>
          <View style={styles.tagsContainer}>
            {profile?.idealClients && profile.idealClients.length > 0 ? (
              profile.idealClients.map((client, index) => (
                <Tag key={index} label={client} selected />
              ))
            ) : (
              <Text style={styles.emptyText}>No ideal clients added</Text>
            )}
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 44,
  },
  avatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FCD34D',
    overflow: 'hidden',
    marginBottom: 16,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFD7100D',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  bannerContent: {
    flex: 1,
    marginRight: 12,
  },
  bannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
    marginRight: 8,
  },
  bannerPercentage: {
    fontSize: 15,
    fontWeight: '500',
    color: '#059669',
  },
  bannerSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: '#1F2937',
  },
  bannerContinue: {
    backgroundColor: '#FFD710',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bannerContinueText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '400',
    color: '#9CA3AF',
    marginBottom: 12,
  },
  sectionQuestion: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  infoField: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  contactItem: {
    marginBottom: 16,
  },
  contactLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
  },
  tagSelected: {
    backgroundColor: '#F3F4F6',
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4B5563',
  },
  tagTextSelected: {
    color: '#1F2937',
  },
  checkmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FCD34D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
  },
  answerCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
  },
  answerText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  bottomPadding: {
    height: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});
