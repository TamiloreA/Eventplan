import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, TextInput, Dimensions, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Brain, Clock, Send } from 'lucide-react-native';
import { useInsightsStore } from '@/store/insightsStore';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;

// Color palette for avatars
const AVATAR_COLORS = ['#FFD700', '#DBEAFE', '#DCFCE7', '#FECACA', '#E9D5FF', '#FED7AA'];

export default function RelationshipInsightsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  
  const { insights, loading, error, fetchInsights } = useInsightsStore();

  useEffect(() => {
    // Fetch insights only if stale (handled by the store)
    fetchInsights();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchInsights(true); // Force refresh
    setRefreshing(false);
  }, [fetchInsights]);

  const getAvatarColor = (index: number) => AVATAR_COLORS[index % AVATAR_COLORS.length];

  const formatLastContact = (daysSince: number | null): string => {
    if (daysSince === null) return 'Never';
    if (daysSince === 0) return 'Today';
    if (daysSince === 1) return '1 day ago';
    if (daysSince < 7) return `${daysSince} days ago`;
    if (daysSince < 14) return '1 week ago';
    if (daysSince < 30) return `${Math.floor(daysSince / 7)} weeks ago`;
    if (daysSince < 60) return '1 month ago';
    return `${Math.floor(daysSince / 30)} months ago`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Relationship Insights</Text>
        <View style={styles.placeholderRight} />
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9333EA"
            colors={['#9333EA']}
          />
        }
      >
        {loading && insights.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#9333EA" />
            <Text style={styles.loadingText}>Loading insights...</Text>
          </View>
        ) : error && insights.length === 0 ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => fetchInsights(true)} style={styles.retryButton}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : insights.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Brain size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>No contacts yet</Text>
            <Text style={styles.emptySubtext}>Import contacts to see AI insights</Text>
          </View>
        ) : (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            decelerationRate="fast"
            snapToInterval={CARD_WIDTH + 16}
          >
            {insights.map((card, index) => (
              <View key={card._id} style={styles.card}>
                
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <View style={[styles.avatar, { backgroundColor: getAvatarColor(index) }]}>
                    <Text style={styles.avatarInitials}>{card.initials}</Text>
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName} numberOfLines={1}>{card.name}</Text>
                    <View style={styles.timeTag}>
                      <Clock size={12} color="#6B7280" />
                      <Text style={styles.timeText}>
                        Last contact: {formatLastContact(card.daysSinceContact)}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Interactions</Text>
                    <Text style={styles.statValue}>{card.interactions}</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Response Rate</Text>
                    <Text style={styles.statValue}>{card.responseRate}%</Text>
                  </View>
                </View>

                {/* Insight Box */}
                <View style={[
                  styles.insightBox, 
                  card.type === 'warning' && styles.insightWarning,
                  card.type === 'success' && styles.insightSuccess,
                ]}>
                  <View style={styles.insightIcon}>
                    <Brain size={16} color={card.type === 'warning' ? '#EAB308' : card.type === 'success' ? '#16A34A' : '#3B82F6'} />
                  </View>
                  <Text style={[
                    styles.insightText,
                    card.type === 'warning' && styles.insightTextWarning,
                    card.type === 'success' && styles.insightTextSuccess,
                  ]}>{card.insight}</Text>
                </View>
                
              </View>
            ))}
          </ScrollView>
        )}
      </ScrollView>

      {/* Bottom Search Bar */}
      <View style={styles.bottomBar}>
        <TextInput
            style={styles.input}
            placeholder="Search contacts with AI insight"
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.sendButton}>
            <Send size={24} color="#000" />
        </TouchableOpacity>
      </View>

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
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  placeholderRight: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 24,
    flexGrow: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#9333EA',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#6B7280',
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16, 
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginRight: 16,
    height: 220,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 0,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 10,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  insightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF', // Default blue
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  insightWarning: {
    backgroundColor: '#FEFCE8',
  },
  insightSuccess: {
    backgroundColor: '#DCFCE7',
  },
  insightIcon: {
    marginTop: 0,
  },
  insightText: {
    flex: 1,
    fontSize: 12,
    color: '#1E40AF', // Default blue
    lineHeight: 16,
    fontWeight: '500',
  },
  insightTextWarning: {
    color: '#854D0E',
  },
  insightTextSuccess: {
    color: '#166534',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 7,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#111827',
  },
  sendButton: {
    width: 52,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
