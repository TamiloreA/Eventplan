import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Brain, Zap, TrendingUp, Sparkles, ChevronRight } from 'lucide-react-native';

export default function AIToolsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'tools' | 'generator'>('tools');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#000" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Tools</Text>
        <View style={styles.placeholderRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.subtitle}>Supercharge your follow-ups with AI</Text>

        {/* Toggle Segmented Control */}
        <View style={styles.toggleContainer}>
          <Pressable 
            style={[styles.toggleButton, activeTab === 'tools' && styles.activeToggleButton]}
            onPress={() => setActiveTab('tools')}
          >
            <Text style={[styles.toggleText, activeTab === 'tools' && styles.activeToggleText]}>AI Tools</Text>
          </Pressable>
          <Pressable 
            style={[styles.toggleButton, activeTab === 'generator' && styles.activeToggleButton]}
            onPress={() => setActiveTab('generator')}
          >
            <Text style={[styles.toggleText, activeTab === 'generator' && styles.activeToggleText]}>Email Generator</Text>
          </Pressable>
        </View>

        {activeTab === 'tools' ? (
          <>
            {/* Feature Cards */}
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push('/relationship-insights')}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#F3E8FF' }]}>
                <Brain color="#9333EA" size={24} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Relationship Insights</Text>
                <Text style={styles.cardDescription}>AI-powered analysis of your contact interactions</Text>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>5 Insights available</Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#DBEAFE' }]}>
                <Zap color="#2563EB" size={24} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Smart Follow-up Suggestions</Text>
                <Text style={styles.cardDescription}>Get AI recommendation on who to follow up with</Text>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>8 suggested follow-ups</Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#DCFCE7' }]}>
                <TrendingUp color="#16A34A" size={24} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Engagement Analytics</Text>
                <Text style={styles.cardDescription}>Track response rate and engagement patterns</Text>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>68% response rate</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Recent AI Insights */}
            <Text style={styles.sectionTitle}>Recent AI Insights</Text>
            
            <View style={styles.insightsCard}>
              <View style={styles.insightItem}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.insightText}>
                  Sarah Johnson hasn't been contacted in 2 weeks - <Text style={styles.highlight}>high priority follow-up</Text>
                </Text>
              </View>
              <View style={styles.divider} />
              
              <View style={styles.insightItem}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.insightText}>
                  Michael Chen typically responds within 24 hours - <Text style={styles.highlight}>best time to reach: mornings</Text>
                </Text>
              </View>
              <View style={styles.divider} />
              
              <View style={styles.insightItem}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.insightText}>
                  Your response rate increases 40% when following up <Text style={styles.highlight}>within 3 days</Text>
                </Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Sparkles size={48} color="#9CA3AF" />
            <Text style={styles.emptyStateText}>Email Generator Coming Soon</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Light gray background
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
    fontSize: 20,
    fontWeight: '500',
    color: '#000',
  },
  placeholderRight: {
    width: 32,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F6F6F6',
    borderRadius: 20,
    padding: 4,
    marginBottom: 24,
    alignSelf: 'center',
  },
  toggleButton: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  activeToggleButton: {
    backgroundColor: '#fff',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#6B7280',
  },
  activeToggleText: {
    color: '#000',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 18,
  },
  badgeContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '400',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 16,
  },
  insightsCard: {
    backgroundColor: '#F6F6F6',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  bullet: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8,
    marginTop: 2,
  },
  insightText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    flex: 1,
  },
  highlight: {
    color: '#4B5563', // Keeping it subtle, or could be darker
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    marginTop: 16,
    color: '#9CA3AF',
    fontSize: 16,
  },
});
