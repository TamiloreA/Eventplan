import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Sparkles, Plus } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { contactsApi, Contact } from '@/features/contacts/api/contactsApi';
import { debounce } from 'lodash';

// Helper for initials
const getInitials = (firstName: string, lastName?: string) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
};

// Generates a consistent background color for avatar based on name
const getAvatarColor = (name: string) => {
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export default function ContactsScreen() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const hasInitialized = useRef(false);

  const fetchContacts = async (pageToFetch = 1, query = '', isBackgroundRefresh = false) => {
    try {
      if (pageToFetch === 1 && !isBackgroundRefresh) setLoading(true);
      
      let response;
      if (query.trim()) {
        response = await contactsApi.searchContacts(query);
      } else {
        response = await contactsApi.getContacts(pageToFetch);
      }

      if (response.success && response.data) {
        if (pageToFetch === 1) {
          setContacts(response.data.contacts);
        } else {
          setContacts(prev => [...prev, ...response.data!.contacts]);
        }
        
        // Check if there are more contacts to load
        // For search, we currently get all results at once so no pagination
        if (query.trim()) {
            setHasMore(false);
        } else {
            // Check pagination info if available, or assume based on result count
            // @ts-ignore - types need update to support pagination fully if not there
            const totalPages = response.data.pagination?.pages || 1;
            setHasMore(pageToFetch < totalPages);
        }
      }
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load only once
  useEffect(() => {
    if (!hasInitialized.current) {
      fetchContacts();
      hasInitialized.current = true;
    }
  }, []);

  // Refetch when screen regains focus (e.g., after editing a contact)
  useFocusEffect(
    useCallback(() => {
      // Only refetch if already initialized (coming back from another screen)
      if (hasInitialized.current) {
        fetchContacts(1, searchQuery, true); // Background refresh - no loading spinner
      }
    }, [searchQuery])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchContacts(1, searchQuery);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore && !searchQuery) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchContacts(nextPage);
    }
  };

  const debouncedSearch = useCallback(
    debounce((text: string) => {
      setPage(1);
      fetchContacts(1, text);
    }, 500),
    []
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSearch(text);
  };

  const renderContactItem = ({ item }: { item: Contact }) => {
    // Format last contact date (mock logic or actual field if format is known)
    const lastContactText = item.lastInteraction 
        ? `Last contact: ${new Date(item.lastInteraction).toLocaleDateString()}`
        : 'Last contact: 5 days ago'; // Placeholder matching design

    return (
      <TouchableOpacity 
        style={styles.contactCard}
        onPress={() => router.push({ 
          pathname: '/contact-details', 
          params: { id: item._id, contactData: JSON.stringify(item) } 
        })}
        activeOpacity={0.7}
      >
        <View style={[styles.avatar, { backgroundColor: item.avatar ? '#FFF' : getAvatarColor(item.firstName) }]}>
           {item.avatar ? (
             <Image source={{ uri: item.avatar }} style={styles.avatarImage} />
           ) : (
             <Text style={styles.initials}>{getInitials(item.firstName, item.lastName)}</Text>
           )}
        </View>
        
        <View style={styles.contactInfo}>
            <Text style={styles.contactName}>
                {item.firstName} {item.lastName}
            </Text>
            {(item.jobTitle || item.company) && (
                <Text style={styles.contactRole} numberOfLines={1}>
                    {[item.jobTitle, item.company].filter(Boolean).join(', ')}
                </Text>
            )}
            <Text style={styles.lastContact}>{lastContactText}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!loading || refreshing) return null;
    return (
        <View style={{ padding: 20 }}>
            <ActivityIndicator size="small" color="#FFD700" />
        </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contacts</Text>
        <View style={styles.placeholderRight} /> 
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
            <Sparkles size={20} color="#FFD700" style={styles.searchIcon} />
            <TextInput
                style={styles.searchInput}
                placeholder="Search contacts"
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={handleSearchChange}
            />
        </View>
      </View>

      {/* Contact List */}
      <FlatList
        data={contacts}
        renderItem={renderContactItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#FFD700" />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter()}
        ListEmptyComponent={
            !loading ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>No contacts found</Text>
                </View>
            ) : null
        }
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#111827',
  },
  placeholderRight: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 45,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Space for FAB
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    // Very subtle shadow/border like design
    // borderWidth: 1,
    // borderColor: '#F3F4F6',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  initials: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  contactRole: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  lastContact: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    color: '#6B7280',
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
});
