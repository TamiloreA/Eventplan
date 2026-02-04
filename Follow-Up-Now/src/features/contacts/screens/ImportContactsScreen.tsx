import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, SafeAreaView, ActivityIndicator, TextInput, FlatList, Image } from 'react-native';
import * as Contacts from 'expo-contacts';
import { useRouter } from 'expo-router';
import { ArrowLeft, Search, Sparkles, Square, CheckSquare, Check } from 'lucide-react-native'; // Assuming lucide-react-native is available
import { PeopleIcon } from '@/components/ui/icons/HomeIcons';
import { PrimaryButton } from '@/components/ui/buttons/PrimaryButton'; // Adjust path if needed
import { StatusBar } from 'expo-status-bar';
import Svg, { Path } from 'react-native-svg';
import { SimpleToast } from '@/components/ui/toasts/SimpleToast';
import MessageComposerModal from './ComposeMessageScreen';
import { contactsApi, CreateContactData } from '../api/contactsApi';
import { useInsightsStore } from '@/store/insightsStore';

const CustomCheckIcon = () => (
  <Svg width="13" height="9" viewBox="0 0 13 9" fill="none">
    <Path 
      d="M12.354 0.854028L4.35403 8.85403C4.30759 8.90052 4.25245 8.9374 4.19175 8.96256C4.13105 8.98772 4.06599 9.00067 4.00028 9.00067C3.93457 9.00067 3.86951 8.98772 3.80881 8.96256C3.74811 8.9374 3.69296 8.90052 3.64653 8.85403L0.146528 5.35403C0.0527077 5.26021 0 5.13296 0 5.00028C0 4.8676 0.0527077 4.74035 0.146528 4.64653C0.240348 4.55271 0.367596 4.5 0.500278 4.5C0.63296 4.5 0.760208 4.55271 0.854028 4.64653L4.00028 7.7934L11.6465 0.146528C11.7403 0.0527074 11.8676 -9.88557e-10 12.0003 0C12.133 9.88558e-10 12.2602 0.0527074 12.354 0.146528C12.4478 0.240348 12.5006 0.367596 12.5006 0.500278C12.5006 0.63296 12.4478 0.760208 12.354 0.854028Z" 
      fill="#0A0A0A"
    />
  </Svg>
);

type ContactItem = Contacts.Contact & {
  selected?: boolean;
  id?: string;
};

export default function ImportContactsScreen() {
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  
  // Search State
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ContactItem[]>([]);
  const [allContacts, setAllContacts] = useState<ContactItem[]>([]);
  const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(new Set());
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  // Message Modal State
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedContactsForMessage, setSelectedContactsForMessage] = useState<{id?: string; name: string; email?: string}[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importedContacts, setImportedContacts] = useState<{_id: string; firstName: string; lastName?: string; emails?: {value: string}[]}[]>([]);

  useEffect(() => {
    (async () => {
      const { status } = await Contacts.getPermissionsAsync();
      if (status === 'granted') {
        setHasPermission(true);
        loadContacts();
      } else {
        setHasPermission(false);
        setShowPermissionModal(true);
      }
    })();
  }, []);

  const requestPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status === 'granted') {
      setHasPermission(true);
      setShowPermissionModal(false);
      loadContacts();
    } else {
      Alert.alert('Permission Denied', 'We need permission to access your contacts to import them.');
    }
  };

  const loadContacts = async () => {
    setLoading(true);
    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.Emails, Contacts.Fields.PhoneNumbers, Contacts.Fields.Image, Contacts.Fields.JobTitle, Contacts.Fields.Company],
    });

    if (data.length > 0) {
      console.log('Contacts loaded:', data.length);
      setAllContacts(data);
    }
    setLoading(false);
  };

  const handleSearch = (text: string) => {
    setQuery(text);
    if (text.length === 0) {
      setResults([]);
      return;
    }

    const lowerText = text.toLowerCase();
    const filtered = allContacts.filter(contact => {
      const nameMatch = contact.name?.toLowerCase().includes(lowerText);
      const companyMatch = contact.company?.toLowerCase().includes(lowerText);
      const jobMatch = contact.jobTitle?.toLowerCase().includes(lowerText);
      
      return nameMatch || companyMatch || jobMatch;
    });
    
    setResults(filtered);
    setSelectedContactIds(new Set()); // Reset selection on new search
  };

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedContactIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedContactIds(newSelection);
  };

  const toggleSelectAll = () => {
    if (selectedContactIds.size === results.length && results.length > 0) {
      setSelectedContactIds(new Set());
    } else {
      const newSelection = new Set();
      results.forEach(c => c.id && newSelection.add(c.id));
      setSelectedContactIds(newSelection as Set<string>);
    }
  };

  const isAllSelected = results.length > 0 && selectedContactIds.size === results.length;

  const handleImportSearchResult = async () => {
    if (selectedContactIds.size === 0) {
        Alert.alert('No Selection', 'Please select at least one contact to import.');
        return;
    }
    
    setIsImporting(true);
    
    try {
        // Get selected contacts from results
        const selectedContacts = results.filter(c => c.id && selectedContactIds.has(c.id));
        
        // Convert expo-contacts format to API format
        const contactsToImport: CreateContactData[] = selectedContacts.map(contact => ({
            firstName: contact.firstName || contact.name?.split(' ')[0] || 'Unknown',
            lastName: contact.lastName || contact.name?.split(' ').slice(1).join(' '),
            emails: contact.emails?.map(e => ({ label: e.label, value: e.email || '' })).filter(e => e.value) || [],
            phoneNumbers: contact.phoneNumbers?.map(p => ({ label: p.label, value: p.number || '' })).filter(p => p.value) || [],
            company: contact.company,
            jobTitle: contact.jobTitle,
            source: 'phone' as const,
            deviceContactId: contact.id,
        }));
        
        // Call bulk import API
        const response = await contactsApi.bulkImport({
            contacts: contactsToImport,
            skipDuplicates: true,
        });
        
        if (response.success) {
            console.log('Import results:', response.data?.results);
            // Store imported contacts with their MongoDB IDs
            if (response.data?.results?.contacts) {
                setImportedContacts(response.data.results.contacts);
            }
            // Invalidate insights cache so it refreshes on next visit
            useInsightsStore.getState().clearInsights();
            // Show success modal
            setShowSuccessModal(true);
        } else {
            Alert.alert('Import Failed', response.message || 'Failed to import contacts');
        }
    } catch (error) {
        console.error('Import error:', error);
        Alert.alert('Error', 'An error occurred while importing contacts');
    } finally {
        setIsImporting(false);
    }
  };



  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Import Contacts</Text>
        <View style={styles.placeholderRight} /> 
      </View>

      <Text style={styles.subtitle}>
        Import directly from your phone by using AI to search by name, role, city, and more.
      </Text>

      {/* AI Search Input */}
      <View style={styles.searchBar}>
        <Sparkles size={20} color="#FFD700" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Describe your contact to search"
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={handleSearch}
        />
      </View>

      {/* Results Header */}
      {results.length > 0 && (
         <View style={styles.resultsHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <PeopleIcon size={16} color="#6B7280" />
                <Text style={styles.resultsCount}>
                  {selectedContactIds.size > 0 
                    ? `${selectedContactIds.size} ${selectedContactIds.size === 1 ? 'Contact' : 'Contacts'} selected`
                    : `${results.length} ${results.length === 1 ? 'Contact' : 'Contacts'} found`
                  }
                </Text>
            </View>
            <TouchableOpacity onPress={toggleSelectAll} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.selectAllText}>Select All</Text>
                {isAllSelected ? (
                    <View style={styles.checkedBox}>
                        <CustomCheckIcon />
                    </View>
                ) : (
                    <View style={styles.uncheckedBox} />
                )}
            </TouchableOpacity>
         </View>
      )}

      {/* Results List */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id ?? Math.random().toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.resultCard} 
            activeOpacity={0.7}
            onPress={() => item.id && toggleSelection(item.id)}
          >
            {item.imageAvailable && item.image ? (
                <Image source={{ uri: item.image.uri }} style={styles.avatar} />
            ) : (
                <View style={[styles.avatar, styles.placeholderAvatar]}>
                    <Text style={styles.avatarText}>{item.name?.charAt(0) || '?'}</Text>
                </View>
            )}
            <View style={styles.textContainer}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.details}>
                {item.jobTitle ? item.jobTitle : ''}
                {item.jobTitle && item.company ? ', ' : ''}
                {item.company}
              </Text>
              {/* <Text style={styles.mutual}>{item.mutualConnections} mutual connections</Text> */} 
            </View>
            <View style={styles.checkboxContainer}>
                {item.id && selectedContactIds.has(item.id) ? (
                    <View style={styles.checkedBox}>
                        <CustomCheckIcon />
                    </View>
                ) : (
                    <View style={styles.uncheckedBox} />
                )}
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            query.length > 0 && results.length === 0 ? (
                <Text style={styles.emptyText}>No contacts found matching description.</Text>
            ) : null
        }
      />

      {loading && (
        <ActivityIndicator size="large" color="#FFD700" style={{ marginTop: 20 }} />
      )}

      {results.length > 0 && (
         <View style={styles.footer} pointerEvents="box-none">
            <TouchableOpacity 
                style={styles.primaryButton}
                onPress={handleImportSearchResult}
            >
                <Text style={styles.primaryButtonText}>Import Contact</Text>
            </TouchableOpacity>
        </View>
      )}

      {/* Permission Modal */}
      <Modal visible={showPermissionModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.iconCircle}>
                 <PeopleIcon size={24} color="#374151" />
              </View>
              <View style={styles.modalTextContainer}>
                <Text style={styles.modalTitle}>Allow Contact access</Text>
                <Text style={styles.modalText}>Allow Follow-up Now app to access your contact</Text>
              </View>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.allowButton} onPress={requestPermission}>
                <Text style={styles.allowButtonText}>Allow</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Toast */}
      <SimpleToast 
        visible={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message="Contact Imported"
        type="success"
      />

      <MessageComposerModal 
        visible={showMessageModal}
        onClose={() => setShowMessageModal(false)}
        initialContacts={selectedContactsForMessage}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  placeholderRight: {
    width: 32, // Balance back button
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB', // Light gray
    marginHorizontal: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // Space out count and select all
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  resultsCount: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
    fontWeight: '400',
  },
  selectAllText: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8,
    fontWeight: '400',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB', // Very light gray from screenshot
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFD700',
    marginRight: 16,
  },
  placeholderAvatar: {
    backgroundColor: '#E5E7EB', // Gray-200
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  checkboxContainer: {
    marginLeft: 12,
  },
  uncheckedBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB', // Gray-300
    backgroundColor: 'transparent',
  },
  checkedBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#FFD700', // Yellow background for selected state
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 500,
    color: '#111827',
    marginBottom: 2,
  },
  details: {
    fontSize: 13, // Slightly larger/clearer
    color: '#4B5563', // Gray-600
    marginBottom: 2,
  },
  mutual: {
    fontSize: 12,
    color: '#9CA3AF', // Gray-400
  },
  emptyText: {
    textAlign: 'center',
    color: '#9CA3AF',
    marginTop: 20,
    fontSize: 14,
  },
  footer: {
    padding: 16,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    alignItems: 'center', // Center the button
  },
  // Modal Styles remain...
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60, // approximate status bar + safety
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F9FAFB', // Light gray background
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modalTextContainer: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  modalText: {
    fontSize: 14,
    color: '#6B7280', // Gray-500
    lineHeight: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#111827',
    fontWeight: '600',
    fontSize: 16,
  },
  allowButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowButtonText: {
    color: '#000',
    fontWeight: '600',
  },
  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  successModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    paddingBottom: 40,
  },
  successIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#34D399', // Green-400 equivalent
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  successButtons: {
    width: '100%',
    gap: 12,
  },
  outlineButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  outlineButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  primaryButton: {
    width: '90%',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
});
