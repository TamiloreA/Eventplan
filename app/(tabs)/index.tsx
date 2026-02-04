import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useRouter } from 'expo-router';
import { ArrowUpRight, Bell, Calendar, ChevronRight, MapPin, Plus } from 'lucide-react-native';
import React from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Featured Event Card - Hero Style
const FeaturedEventCard = () => (
  <View style={styles.featuredCard}>
    <Image
      source={{ uri: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop' }}
      style={styles.featuredImage}
    />
    <View style={styles.featuredOverlay}>
      <View style={styles.featuredContent}>
        <View style={styles.featuredBadge}>
          <Text style={styles.featuredBadgeText}>In 3 Days</Text>
        </View>
        <Text style={styles.featuredTitle}>Corporate Gala 2025</Text>
        <View style={styles.featuredMeta}>
          <View style={styles.metaItem}>
            <Calendar size={14} color="#9CA3AF" />
            <Text style={styles.metaText}>March 15, 2025</Text>
          </View>
          <View style={styles.metaItem}>
            <MapPin size={14} color="#9CA3AF" />
            <Text style={styles.metaText}>Grand Plaza Hotel</Text>
          </View>
        </View>
      </View>
    </View>
  </View>
);

// Quick Action Pill
const QuickAction = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity style={styles.quickAction} onPress={onPress}>
    <Text style={styles.quickActionText}>{label}</Text>
    <ArrowUpRight size={16} color="#111827" />
  </TouchableOpacity>
);

// Event List Item - Editorial Style
const EventListItem = ({ 
  title, 
  date, 
  venue, 
  image,
  day 
}: { 
  title: string; 
  date: string; 
  venue: string; 
  image: string;
  day: string;
}) => (
  <TouchableOpacity style={styles.eventListItem}>
    <View style={styles.eventDateBox}>
      <Text style={styles.eventDay}>{day}</Text>
      <Text style={styles.eventMonth}>MAR</Text>
    </View>
    <View style={styles.eventInfo}>
      <Text style={styles.eventListTitle}>{title}</Text>
      <Text style={styles.eventListVenue}>{venue}</Text>
    </View>
    <View style={styles.eventArrow}>
      <ChevronRight size={20} color="#9CA3AF" />
    </View>
  </TouchableOpacity>
);

// Venue Preview - Minimal Card
const VenuePreview = ({ name, location, image }: { name: string; location: string; image: string }) => (
  <TouchableOpacity style={styles.venuePreview}>
    <Image source={{ uri: image }} style={styles.venueImage} />
    <View style={styles.venueInfo}>
      <Text style={styles.venueName}>{name}</Text>
      <Text style={styles.venueLocation}>{location}</Text>
    </View>
  </TouchableOpacity>
);

// Stat Pill
const StatPill = ({ value, label }: { value: string; label: string }) => (
  <View style={styles.statPill}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// Vendor Avatar with Status
const VendorAvatar = ({ name, role, image, status }: { name: string; role: string; image: string; status: 'confirmed' | 'pending' }) => (
  <View style={styles.vendorAvatarContainer}>
    <View style={styles.vendorImageWrapper}>
      <Image source={{ uri: image }} style={styles.vendorImage} />
      <View style={[styles.statusIndicator, { backgroundColor: status === 'confirmed' ? '#65A30D' : '#F59E0B' }]} />
    </View>
    <Text style={styles.vendorName}>{name}</Text>
    <Text style={styles.vendorRole}>{role}</Text>
  </View>
);

// Add Vendor Button
const AddVendorButton = () => (
  <TouchableOpacity style={styles.addVendorBtn}>
    <View style={styles.addVendorCircle}>
      <Plus size={20} color="#78716C" strokeWidth={2} />
    </View>
    <Text style={styles.addVendorText}>Add</Text>
  </TouchableOpacity>
);

export default function HomeScreen() {
  const { resetOnboarding } = useOnboardingStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Sophisticated Color Palette
  const bgColor = '#FAFAF9'; // Warm off-white
  const textDark = '#1C1917'; // Warm black
  const textMuted = '#78716C'; // Warm gray
  const accentTerracotta = '#C2410C'; // Burnt orange
  const accentOchre = '#B45309'; // Golden brown
  const accentSage = '#65A30D'; // Natural green

  const handleReset = async () => {
    resetOnboarding();
    router.replace('/onboarding');
  };

  return (
    <>
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header - Minimal */}
          <Animated.View 
            entering={FadeInDown.delay(100).duration(500)}
            style={styles.header}
          >
            <View>
              <Text style={styles.greeting}>Good morning,</Text>
              <Text style={styles.userName}>Marty</Text>
            </View>
            
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconBtn}>
                <Bell size={20} color={textMuted} strokeWidth={1.5} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.avatarBtn}>
                <Image
                  source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face' }}
                  style={styles.avatarImage}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Stats Row */}
          <Animated.View 
            entering={FadeInDown.delay(200).duration(500)}
            style={styles.statsRow}
          >
            <StatPill value="2" label="Events" />
            <StatPill value="$5.2k" label="Budget" />
            <StatPill value="12" label="Vendors" />
          </Animated.View>

          {/* Quick Actions */}
          <Animated.View 
            entering={FadeInDown.delay(300).duration(500)}
            style={styles.quickActionsRow}
          >
            <QuickAction label="Create Event" onPress={() => {}} />
            <QuickAction label="Browse Venues" onPress={() => router.push('/(tabs)/venues')} />
          </Animated.View>

          {/* Featured Event - Hero Section */}
          <Animated.View 
            entering={FadeInDown.delay(400).duration(600)}
            style={styles.featuredSection}
          >
            <View style={styles.sectionHeaderLarge}>
              <Text style={styles.sectionTitleLarge}>Next Event</Text>
            </View>
            <FeaturedEventCard />
          </Animated.View>

          {/* Upcoming Events - Editorial List */}
          <Animated.View 
            entering={FadeInDown.delay(500).duration(500)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>View all</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.eventsList}>
              <EventListItem 
                title="Wedding Reception"
                date="April 22, 2025"
                venue="Skyline Gardens"
                day="22"
                image="https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop"
              />
              <EventListItem 
                title="Birthday Celebration"
                date="May 10, 2025"
                venue="Ocean View Resort"
                day="10"
                image="https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=300&fit=crop"
              />
            </View>
          </Animated.View>

          {/* Saved Venues - Magazine Grid */}
          <Animated.View 
            entering={FadeInDown.delay(600).duration(500)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Saved Venues</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Explore</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.venuesScroll}
            >
              <VenuePreview 
                name="Grand Plaza"
                location="New York"
                image="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=500&fit=crop"
              />
              <VenuePreview 
                name="Skyline Gardens"
                location="Los Angeles"
                image="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=400&h=500&fit=crop"
              />
              <VenuePreview 
                name="Ocean Resort"
                location="Miami"
                image="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&h=500&fit=crop"
              />
            </ScrollView>
          </Animated.View>

          {/* Budget Overview - Editorial Card */}
          <Animated.View 
            entering={FadeInDown.delay(700).duration(500)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Budget Overview</Text>
              <Text style={styles.budgetAmount}>$5,200 / $8,000</Text>
            </View>
            
            <View style={styles.budgetCard}>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                  <View style={[styles.progressBarFill, { width: '65%' }]} />
                </View>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>65% spent</Text>
                  <Text style={styles.progressRemaining}>$2,800 left</Text>
                </View>
              </View>
              
              <View style={styles.budgetBreakdown}>
                <View style={styles.budgetItem}>
                  <View style={[styles.budgetDot, { backgroundColor: '#C2410C' }]} />
                  <Text style={styles.budgetItemLabel}>Venue</Text>
                  <Text style={styles.budgetItemValue}>$2,400</Text>
                </View>
                <View style={styles.budgetItem}>
                  <View style={[styles.budgetDot, { backgroundColor: '#B45309' }]} />
                  <Text style={styles.budgetItemLabel}>Catering</Text>
                  <Text style={styles.budgetItemValue}>$1,800</Text>
                </View>
                <View style={styles.budgetItem}>
                  <View style={[styles.budgetDot, { backgroundColor: '#65A30D' }]} />
                  <Text style={styles.budgetItemLabel}>Decor</Text>
                  <Text style={styles.budgetItemValue}>$1,000</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Top Vendors - Circular Avatars */}
          <Animated.View 
            entering={FadeInDown.delay(800).duration(500)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Vendors</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Manage</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.vendorsRow}>
              <VendorAvatar 
                name="Elena"
                role="Photographer"
                image="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face"
                status="confirmed"
              />
              <VendorAvatar 
                name="Marcus"
                role="Caterer"
                image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
                status="pending"
              />
              <VendorAvatar 
                name="Sarah"
                role="Florist"
                image="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
                status="confirmed"
              />
              <VendorAvatar 
                name="James"
                role="DJ"
                image="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face"
                status="confirmed"
              />
              <AddVendorButton />
            </View>
          </Animated.View>

          {/* Debug Button */}
          <TouchableOpacity onPress={handleReset} style={styles.debugBtn}>
            <Text style={styles.debugBtnText}>Reset Onboarding</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  userName: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F4',
  },
  avatarBtn: {
    width: 44,
    height: 44,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    resizeMode: 'cover',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statPill: {
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  statLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1C1917',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 100,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  featuredSection: {
    marginBottom: 32,
  },
  sectionHeaderLarge: {
    marginBottom: 16,
  },
  sectionTitleLarge: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.3,
  },
  featuredCard: {
    width: width - 48,
    height: 280,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    padding: 20,
  },
  featuredContent: {
    gap: 8,
  },
  featuredBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  featuredTitle: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  featuredMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#D1D5DB',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  eventsList: {
    gap: 12,
  },
  eventListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  eventDateBox: {
    width: 50,
    height: 50,
    backgroundColor: '#F5F5F4',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  eventDay: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#1C1917',
  },
  eventMonth: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: '#78716C',
  },
  eventInfo: {
    flex: 1,
  },
  eventListTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
    marginBottom: 4,
  },
  eventListVenue: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  eventArrow: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  venuesScroll: {
    gap: 12,
    paddingRight: 24,
  },
  venuePreview: {
    width: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  venueImage: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
  },
  venueInfo: {
    padding: 12,
  },
  venueName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
    marginBottom: 2,
  },
  venueLocation: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  debugBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 20,
  },
  debugBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  // Budget Section Styles
  budgetAmount: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  budgetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  progressBarContainer: {
    marginBottom: 20,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#F5F5F4',
    borderRadius: 100,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#C2410C',
    borderRadius: 100,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
  },
  progressRemaining: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#65A30D',
  },
  budgetBreakdown: {
    gap: 12,
  },
  budgetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  budgetItemLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  budgetItemValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
  },
  // Vendor Section Styles
  vendorsRow: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 8,
  },
  vendorAvatarContainer: {
    alignItems: 'center',
    gap: 6,
  },
  vendorImageWrapper: {
    position: 'relative',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#E7E5E4',
    overflow: 'hidden',
  },
  vendorImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  vendorName: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#1C1917',
    marginTop: 4,
  },
  vendorRole: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#78716C',
  },
  addVendorBtn: {
    alignItems: 'center',
    gap: 6,
  },
  addVendorCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F5F5F4',
    borderWidth: 2,
    borderColor: '#E7E5E4',
    justifyContent: 'center',
    alignItems: 'center',
    borderStyle: 'dashed',
  },
  addVendorText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#78716C',
    marginTop: 4,
  },
});
