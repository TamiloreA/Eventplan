import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Sparkles } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/buttons/PrimaryButton';
import { StatusBar } from 'expo-status-bar';

// Mock Data
const MOCK_RESULTS = [
  {
    id: '1',
    name: 'Sarah Miller',
    jobTitle: 'VP of Marketing',
    company: 'Acme Corp',
    mutualConnections: 8,
    image: 'https://i.pravatar.cc/150?u=sarah',
  }
];

export default function AIContactSearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof MOCK_RESULTS>([]);

  const handleSearch = (text: string) => {
    setQuery(text);
    if (text.toLowerCase().includes('realtor') || text.length > 3) {
      setResults(MOCK_RESULTS);
    } else {
      setResults([]);
    }
  };

  const handleImport = () => {
    // Logic to import mocked contact
    console.log('Importing contact');
    router.back(); // Return to previous screen or home
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Import Contacts</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <Text style={styles.subtitle}>
        Import directly from your phone by using AI to search by name, role, city, and more.
      </Text>

      {/* AI Search Input */}
      <View style={styles.searchContainer}>
        <Sparkles color="#FFD700" size={20} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder="Describe your contact to search"
          placeholderTextColor="#999"
          value={query}
          onChangeText={handleSearch}
          autoFocus={true}
        />
      </View>

      {/* Results Header */}
      {results.length > 0 && (
         <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>{results.length} Contact found</Text>
         </View>
      )}

      {/* Results List */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.resultCard}>
            <Image source={{ uri: item.image }} style={styles.avatar} />
            <View style={styles.textContainer}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.details}>{item.jobTitle}, {item.company}</Text>
              <Text style={styles.mutual}>{item.mutualConnections} mutual connections</Text>
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            query.length > 0 && results.length === 0 ? (
                <Text style={styles.emptyText}>No contacts found matching description.</Text>
            ) : null
        }
      />

      {results.length > 0 && (
        <View style={styles.footer}>
           <PrimaryButton title="Import Contact" onPress={handleImport} />
        </View>
      )}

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
    padding: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  resultsHeader: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFD700',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  details: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  mutual: {
    fontSize: 12,
    color: '#999',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
  footer: {
    padding: 16,
    // position: 'absolute', // Optional: if we want it floating, otherwise it's below list
    // bottom: 0,
    // left: 0,
    // right: 0,
  },
});
