import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, ChevronDown, Sparkles, Check } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { contactsApi, Contact, CreateContactData } from '@/features/contacts/api/contactsApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInsightsStore } from '@/store/insightsStore';

// Predefined options for hobbies
const HOBBY_OPTIONS = ['Music', 'Travel', 'Photography', 'Writing', 'Content Creation', 'Gaming', 'Sports', 'Swimming', 'Golf'];

// Predefined options for ideal clients
const IDEAL_CLIENT_OPTIONS = ['Founders & Business Owners', 'Recruiters', 'Managers', 'Consultants & Advisors', 'Sales', 'Head of Sales', 'PM', 'Business Developer', 'Account Executive'];

export default function EditContactScreen() {
  const router = useRouter();
  const { id, contactData } = useLocalSearchParams<{ id: string; contactData?: string }>();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [contact, setContact] = useState<Contact | null>(null);
  
  // Form State - Basic Info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [dob, setDob] = useState('');
  
  // Contact Details
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [website, setWebsite] = useState('');
  
  // Additional Info
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [customHobby, setCustomHobby] = useState('');
  const [openToReferrals, setOpenToReferrals] = useState(true);
  const [referralNotes, setReferralNotes] = useState('');
  const [selectedIdealClients, setSelectedIdealClients] = useState<string[]>([]);
  const [customIdealClient, setCustomIdealClient] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (contactData) {
      try {
        const c = JSON.parse(contactData) as Contact;
        populateForm(c);
      } catch (err) {
        console.error('Error parsing contact data:', err);
        if (id) fetchContact(id);
      }
    } else if (id) {
      fetchContact(id);
    }
  }, [id, contactData]);

  const populateForm = (c: Contact) => {
    setContact(c);
    setFirstName(c.firstName || '');
    setLastName(c.lastName || '');
    setJobTitle(c.jobTitle || '');
    setCompany(c.company || '');
    setEmail(c.emails?.[0]?.value || '');
    setPhone(c.phoneNumbers?.[0]?.value || '');
    setLinkedIn(c.linkedIn || '');
    setWebsite(c.website || '');
    setNotes(c.notes || '');
    // New fields
    setDob(c.dateOfBirth || '');
    setSelectedHobbies(c.hobbies || []);
    setOpenToReferrals(c.openToReferrals ?? false);
    setReferralNotes(c.referralNotes || '');
    setSelectedIdealClients(c.idealClients || []);
  };

  const fetchContact = async (contactId: string) => {
    try {
      setLoading(true);
      const response = await contactsApi.getContact(contactId);
      if (response.success && response.data?.contact) {
        populateForm(response.data.contact);
      }
    } catch (err) {
      console.error('Error fetching contact:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleHobby = (hobby: string) => {
    setSelectedHobbies(prev => 
      prev.includes(hobby) 
        ? prev.filter(h => h !== hobby)
        : [...prev, hobby]
    );
  };

  const addCustomHobby = () => {
    if (customHobby.trim() && !selectedHobbies.includes(customHobby.trim())) {
      setSelectedHobbies([...selectedHobbies, customHobby.trim()]);
      setCustomHobby('');
    }
  };

  const toggleIdealClient = (client: string) => {
    setSelectedIdealClients(prev => 
      prev.includes(client) 
        ? prev.filter(c => c !== client)
        : [...prev, client]
    );
  };

  const addCustomIdealClient = () => {
    if (customIdealClient.trim() && !selectedIdealClients.includes(customIdealClient.trim())) {
      setSelectedIdealClients([...selectedIdealClients, customIdealClient.trim()]);
      setCustomIdealClient('');
    }
  };

  const handleSave = async () => {
    if (!id || !firstName) return;

    try {
      setSaving(true);
      const updateData: Partial<CreateContactData> = {
        firstName,
        lastName,
        jobTitle,
        company,
        emails: email ? [{ value: email, label: 'Work' }] : [],
        phoneNumbers: phone ? [{ value: phone, label: 'Mobile' }] : [],
        linkedIn: linkedIn || undefined,
        website: website || undefined,
        notes: notes || undefined,
        // New fields
        dateOfBirth: dob || undefined,
        hobbies: selectedHobbies,
        openToReferrals,
        referralNotes: referralNotes || undefined,
        idealClients: selectedIdealClients,
      };

      console.log('📤 Sending update data:', JSON.stringify(updateData, null, 2));
      const response = await contactsApi.updateContact(id, updateData);
      
      if (response.success) {
        useInsightsStore.getState().clearInsights();
        router.back();
      } else {
        alert(response.message || 'Failed to update contact');
      }
    } catch (err) {
      console.error('Error updating contact:', err);
      alert('Failed to update contact');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
     return (
        <View style={styles.loadingContainer}>
           <ActivityIndicator size="large" color="#000" />
        </View>
     );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.placeholder} />
          <Text style={styles.headerTitle}>Edit Contact</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <X color="#111827" size={24} />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.content} 
            showsVerticalScrollIndicator={false}
          >
            
            {/* Personal Info Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Personal Info</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>First Name</Text>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Sarah"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Miller"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

               <View style={styles.inputGroup}>
                <Text style={styles.label}>Job Title</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon]}
                    value={jobTitle}
                    onChangeText={setJobTitle}
                    placeholder="VP of Marketing"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Sparkles size={16} color="#FBBF24" style={styles.inputIcon} />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Company</Text>
                <TextInput
                  style={styles.input}
                  value={company}
                  onChangeText={setCompany}
                  placeholder="Acme Corp"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Date of Birth</Text>
                <TextInput
                  style={styles.input}
                  value={dob}
                  onChangeText={setDob}
                  placeholder="DD-MM-YYYY"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

             {/* Contact Details Section */}
             <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contact Details</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email Address</Text>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="sarah@techcorp.com"
                      placeholderTextColor="#9CA3AF"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phone Number</Text>
                    <View style={styles.phoneInputContainer}>
                        <View style={styles.countryCode}>
                            <Text style={styles.flag}>🇺🇸</Text>
                            <Text style={styles.dialCode}>+1</Text>
                            <ChevronDown size={14} color="#6B7280" />
                        </View>
                        <TextInput
                            style={styles.phoneInput}
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                            placeholder="22 287 455"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>
                </View>

                 <View style={styles.inputGroup}>
                    <Text style={styles.label}>LinkedIn Profile</Text>
                    <TextInput
                      style={styles.input}
                      value={linkedIn}
                      onChangeText={setLinkedIn}
                      placeholder="linkedin.com/in/sarahmiller"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Website</Text>
                    <TextInput
                      style={styles.input}
                      value={website}
                      onChangeText={setWebsite}
                      placeholder="techcorp.com"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                    />
                </View>
             </View>

             {/* Hobbies Section */}
             <View style={styles.section}>
                <Text style={styles.sectionTitle}>Hobbies</Text>
                
                <TextInput
                  style={styles.input}
                  value={customHobby}
                  onChangeText={setCustomHobby}
                  placeholder="Enter hobbie"
                  placeholderTextColor="#9CA3AF"
                  onSubmitEditing={addCustomHobby}
                  returnKeyType="done"
                />
                
                <View style={styles.chipsContainer}>
                  {HOBBY_OPTIONS.map((hobby) => {
                    const isSelected = selectedHobbies.includes(hobby);
                    return (
                      <TouchableOpacity 
                        key={hobby} 
                        style={[styles.chip, isSelected && styles.chipSelected]}
                        onPress={() => toggleHobby(hobby)}
                      >
                        {isSelected && (
                          <View style={styles.checkBadge}>
                            <Check size={10} color="#111827" strokeWidth={3} />
                          </View>
                        )}
                        <Text style={styles.chipText}>{hobby}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  {/* Custom hobbies that aren't in preset */}
                  {selectedHobbies
                    .filter(h => !HOBBY_OPTIONS.includes(h))
                    .map((hobby) => (
                      <TouchableOpacity 
                        key={hobby} 
                        style={[styles.chip, styles.chipSelected]}
                        onPress={() => toggleHobby(hobby)}
                      >
                        <View style={styles.checkBadge}>
                          <Check size={10} color="#111827" strokeWidth={3} />
                        </View>
                        <Text style={styles.chipText}>{hobby}</Text>
                      </TouchableOpacity>
                    ))
                  }
                </View>
             </View>

             {/* Referrals Section */}
             <View style={styles.section}>
                <Text style={styles.sectionTitle}>Are you open to more referrals?</Text>
                
                <View style={styles.toggleRow}>
                  <TouchableOpacity 
                    style={[styles.toggleBtn, openToReferrals && styles.toggleBtnActive]}
                    onPress={() => setOpenToReferrals(true)}
                  >
                    {openToReferrals && (
                      <View style={styles.toggleCheck}>
                        <Check size={10} color="#111827" strokeWidth={3} />
                      </View>
                    )}
                    <Text style={[styles.toggleText, openToReferrals && styles.toggleTextActive]}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.toggleBtn, !openToReferrals && styles.toggleBtnActive]}
                    onPress={() => setOpenToReferrals(false)}
                  >
                    {!openToReferrals && (
                      <View style={styles.toggleCheck}>
                        <Check size={10} color="#111827" strokeWidth={3} />
                      </View>
                    )}
                    <Text style={[styles.toggleText, !openToReferrals && styles.toggleTextActive]}>No</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.referralQuestion}>
                  Who are good referral to give &{'\n'}receive business?
                </Text>
                
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={referralNotes}
                  onChangeText={setReferralNotes}
                  placeholder="Describe them"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
             </View>

             {/* Ideal Client Section */}
             <View style={styles.section}>
                <Text style={styles.sectionTitle}>Who is your ideal client?</Text>
                
                <TextInput
                  style={styles.input}
                  value={customIdealClient}
                  onChangeText={setCustomIdealClient}
                  placeholder="Enter client"
                  placeholderTextColor="#9CA3AF"
                  onSubmitEditing={addCustomIdealClient}
                  returnKeyType="done"
                />
                
                <View style={styles.chipsContainer}>
                  {IDEAL_CLIENT_OPTIONS.map((client) => {
                    const isSelected = selectedIdealClients.includes(client);
                    return (
                      <TouchableOpacity 
                        key={client} 
                        style={[styles.chip, isSelected && styles.chipSelected]}
                        onPress={() => toggleIdealClient(client)}
                      >
                        {isSelected && (
                          <View style={styles.checkBadge}>
                            <Check size={10} color="#111827" strokeWidth={3} />
                          </View>
                        )}
                        <Text style={styles.chipText}>{client}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  {/* Custom clients that aren't in preset */}
                  {selectedIdealClients
                    .filter(c => !IDEAL_CLIENT_OPTIONS.includes(c))
                    .map((client) => (
                      <TouchableOpacity 
                        key={client} 
                        style={[styles.chip, styles.chipSelected]}
                        onPress={() => toggleIdealClient(client)}
                      >
                        <View style={styles.checkBadge}>
                          <Check size={10} color="#111827" strokeWidth={3} />
                        </View>
                        <Text style={styles.chipText}>{client}</Text>
                      </TouchableOpacity>
                    ))
                  }
                </View>
             </View>

             {/* Save Button */}
             <TouchableOpacity 
                style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
                onPress={handleSave}
                disabled={saving}
             >
                {saving ? (
                    <ActivityIndicator color="#111827" />
                ) : (
                    <Text style={styles.saveButtonText}>Save Contact</Text>
                )}
             </TouchableOpacity>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  closeBtn: {
    padding: 4,
  },
  placeholder: {
    width: 32,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputWithIcon: {
    paddingRight: 40,
  },
  inputIcon: {
    position: 'absolute',
    right: 16,
  },
  textArea: {
    minHeight: 140,
    paddingTop: 14,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    backgroundColor: '#F3F4F6',
  },
  flag: {
    fontSize: 16,
  },
  dialCode: {
    fontSize: 14,
    color: '#374151',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 6,
  },
  chipSelected: {
    backgroundColor: '#F3F4F6',
  },
  chipText: {
    fontSize: 14,
    color: '#111827',
  },
  checkBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  toggleBtnActive: {
    backgroundColor: '#F3F4F6',
  },
  toggleCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#111827',
  },
  referralQuestion: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
    marginBottom: 12,
    lineHeight: 22,
  },
  saveButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
});
