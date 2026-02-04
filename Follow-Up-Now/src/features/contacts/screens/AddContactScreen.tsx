import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Sparkles, Building } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { contactsApi } from '@/features/contacts/api/contactsApi';
import { toast } from '@/hooks/useToast';

export default function AddContactScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);

  // Personal Info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [referralPartner, setReferralPartner] = useState('');
  const [idealClient, setIdealClient] = useState('');

  // Contact Details
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [website, setWebsite] = useState('');

  // Contact Address
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  const handleSave = async () => {
    if (!firstName.trim()) {
      toast.error('First name is required');
      return;
    }

    setSaving(true);
    try {
      const contactData = {
        firstName: firstName.trim(),
        lastName: lastName.trim() || undefined,
        jobTitle: jobTitle.trim() || undefined,
        company: company.trim() || undefined,
        emails: email.trim() ? [{ value: email.trim(), label: 'Work' }] : [],
        phoneNumbers: phoneNumber.trim() ? [{ value: phoneNumber.trim(), label: 'Mobile' }] : [],
        linkedIn: linkedIn.trim() || undefined,
        website: website.trim() || undefined,
        source: 'manual' as const,
      };

      const response = await contactsApi.importContact(contactData);
      
      if (response.success) {
        toast.success('Contact saved successfully!');
        router.back();
      } else {
        toast.error(response.message || 'Failed to save contact');
      }
    } catch (error) {
      console.error('Error saving contact:', error);
      toast.error('Failed to save contact');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft color="#111827" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Contact</Text>
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Personal Info Section */}
          <Text style={styles.sectionTitle}>Personal Info</Text>
          
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>First Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter first name"
              placeholderTextColor="#9CA3AF"
              value={firstName}
              onChangeText={setFirstName}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Birthday</Text>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#9CA3AF"
              value={birthday}
              onChangeText={setBirthday}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Job Title</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                style={styles.inputFlex}
                placeholder="Enter job title"
                placeholderTextColor="#9CA3AF"
                value={jobTitle}
                onChangeText={setJobTitle}
              />
              <Sparkles size={20} color="#FBBF24" />
            </View>
            <Text style={styles.fieldHint}>Located from linkedIn</Text>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Company</Text>
            <View style={styles.inputWithIcon}>
              <View style={styles.companyIcon}>
                <Building size={16} color="#6B7280" />
              </View>
              <TextInput
                style={styles.inputFlex}
                placeholder="Enter company"
                placeholderTextColor="#9CA3AF"
                value={company}
                onChangeText={setCompany}
              />
            </View>
            <Text style={styles.fieldHint}>This email is used for sending follow-ups from your own inbox</Text>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Referral Partner</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter referral partner"
              placeholderTextColor="#9CA3AF"
              value={referralPartner}
              onChangeText={setReferralPartner}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Ideal Client</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter ideal client"
              placeholderTextColor="#9CA3AF"
              value={idealClient}
              onChangeText={setIdealClient}
            />
          </View>

          {/* Contact Details Section */}
          <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Contact Details</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter email address"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <View style={styles.phoneInput}>
              <View style={styles.countryCode}>
                <Text style={styles.flag}>🇺🇸</Text>
                <Text style={styles.countryCodeText}>+1</Text>
              </View>
              <TextInput
                style={styles.phoneInputField}
                placeholder="Enter phone number"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
              />
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>LinkedIn Profile</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                style={styles.inputFlex}
                placeholder="linkedin.com/in/..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                value={linkedIn}
                onChangeText={setLinkedIn}
              />
              <Sparkles size={20} color="#FBBF24" />
            </View>
            <Text style={styles.fieldHint}>This email is used for sending follow-ups from your own inbox</Text>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Website</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter website"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              value={website}
              onChangeText={setWebsite}
            />
          </View>

          {/* Contact Address Section */}
          <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Contact Adress</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Street Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter street name"
              placeholderTextColor="#9CA3AF"
              value={street}
              onChangeText={setStreet}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>City</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter city"
              placeholderTextColor="#9CA3AF"
              value={city}
              onChangeText={setCity}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>State</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter state"
              placeholderTextColor="#9CA3AF"
              value={state}
              onChangeText={setState}
            />
          </View>

          {/* Spacer for button */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Save Button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 16,
  },
  sectionSpacing: {
    marginTop: 24,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: '#6B7280',
    marginBottom: 8,
  },
  fieldHint: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
  },
  inputWithIcon: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputFlex: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  companyIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  phoneInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    marginRight: 12,
  },
  flag: {
    fontSize: 16,
    marginRight: 6,
  },
  countryCodeText: {
    fontSize: 15,
    color: '#111827',
  },
  phoneInputField: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#FBBF24',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});
